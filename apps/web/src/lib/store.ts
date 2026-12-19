import type { ScreenType, WidgetKind } from "@volt/schema";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { feedbackKey, type FeedbackEntry } from "./feedback";
import {
  LESSON_BONUS_XP,
  badgeById,
  evaluateBadges,
  getLevelInfo,
  istDateKey,
  istHour,
  screenXp,
  type BadgeDef,
  type BadgeContext,
  type LessonProgress,
  type ProgressData,
  type ScreenOutcome,
} from "./gamification";

export interface SolveOutcome {
  firstTry: boolean;
  attempts: number;
  hintsUsed: number;
  widgetKind?: WidgetKind;
}

export interface Reward {
  xpGained: number;
  screenXp: number;
  bonusXp: number;
  newBadges: BadgeDef[];
  leveledUp: boolean;
  levelName: string;
}

export interface RecordScreenInput {
  lessonId: string;
  screenId: string;
  screenType: ScreenType;
  screenTotal: number;
  outcome: SolveOutcome;
}

interface ProgressStore extends ProgressData {
  recordScreen: (input: RecordScreenInput) => Reward;
  resetProgress: () => void;
}

const EMPTY_REWARD: Reward = {
  xpGained: 0,
  screenXp: 0,
  bonusXp: 0,
  newBadges: [],
  leveledUp: false,
  levelName: getLevelInfo(0).name,
};

const initialProgress: ProgressData = {
  lessons: {},
  activity: {},
  badges: {},
  totalXp: 0,
};

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...initialProgress,
      recordScreen: ({ lessonId, screenId, screenType, screenTotal, outcome }) => {
        const previous = get();
        const existingLesson: LessonProgress = previous.lessons[lessonId] ?? {
          lessonId,
          screens: {},
          bonusAwarded: false,
        };

        // Replaying an already-completed screen never grants XP twice.
        if (existingLesson.screens[screenId]) {
          return { ...EMPTY_REWARD, levelName: getLevelInfo(previous.totalXp).name };
        }

        const now = new Date();
        const todayKey = istDateKey(now);
        const earnedXp = screenXp(screenType, outcome.firstTry);
        const screenOutcome: ScreenOutcome = {
          type: screenType,
          kind: outcome.widgetKind,
          attempts: outcome.attempts,
          hintsUsed: outcome.hintsUsed,
          firstTry: outcome.firstTry,
          xp: earnedXp,
          completedAt: now.toISOString(),
        };

        const screens = { ...existingLesson.screens, [screenId]: screenOutcome };
        const justCompletedLesson = Object.keys(screens).length >= screenTotal && !existingLesson.bonusAwarded;
        const bonusXp = justCompletedLesson ? LESSON_BONUS_XP : 0;
        const updatedLesson: LessonProgress = {
          ...existingLesson,
          screens,
          bonusAwarded: existingLesson.bonusAwarded || justCompletedLesson,
          completedAt: justCompletedLesson ? now.toISOString() : existingLesson.completedAt,
        };

        const lessons = { ...previous.lessons, [lessonId]: updatedLesson };
        const totalXp = previous.totalXp + earnedXp + bonusXp;
        const activity = { ...previous.activity, [todayKey]: (previous.activity[todayKey] ?? 0) + 1 };

        const beforeLevel = getLevelInfo(previous.totalXp).index;
        const afterLevel = getLevelInfo(totalXp).index;
        const draft: ProgressData = {
          lessons,
          activity,
          badges: previous.badges,
          totalXp,
        };

        const context: BadgeContext = {
          lessonCompletedId: justCompletedLesson ? lessonId : undefined,
          firstTry: outcome.firstTry,
          hintsUsed: outcome.hintsUsed,
          screenType,
          widgetKind: outcome.widgetKind,
          hourIST: istHour(now),
        };
        const earnedIds = evaluateBadges(draft, context).filter((id) => !previous.badges[id]);
        const badges = { ...previous.badges };
        const newBadges: BadgeDef[] = [];
        for (const id of earnedIds) {
          badges[id] = now.toISOString();
          const badge = badgeById(id);
          if (badge) newBadges.push(badge);
        }

        set({ lessons, activity, badges, totalXp });

        return {
          xpGained: earnedXp + bonusXp,
          screenXp: earnedXp,
          bonusXp,
          newBadges,
          leveledUp: afterLevel > beforeLevel,
          levelName: getLevelInfo(totalXp).name,
        };
      },
      resetProgress: () => set({ ...initialProgress }),
    }),
    {
      name: "volt.progress.v1",
      version: 1,
      partialize: (state) => ({
        lessons: state.lessons,
        activity: state.activity,
        badges: state.badges,
        totalXp: state.totalXp,
      }),
    },
  ),
);

export type Theme = "light" | "dark";
export type NarrationLanguage = "en" | "hinglish";

interface SettingsStore {
  soundEnabled: boolean;
  voiceEnabled: boolean;
  /** Spoken and on-screen narration language: English or Roman-script Hinglish. */
  narrationLanguage: NarrationLanguage;
  /** Chosen system voice; null means auto-pick the most natural voice for the language. */
  voiceURI: string | null;
  theme: Theme;
  /** Teacher mode is session-only (never persisted) so a shared device is not left muted. */
  teacherMode: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  setVoiceEnabled: (enabled: boolean) => void;
  setNarrationLanguage: (language: NarrationLanguage) => void;
  toggleNarrationLanguage: () => void;
  setVoiceURI: (voiceURI: string | null) => void;
  toggleTheme: () => void;
  setTeacherMode: (enabled: boolean) => void;
  toggleTeacherMode: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      soundEnabled: true,
      voiceEnabled: true,
      narrationLanguage: "en",
      voiceURI: null,
      theme: "light",
      teacherMode: false,
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setVoiceEnabled: (voiceEnabled) => set({ voiceEnabled }),
      setNarrationLanguage: (narrationLanguage) => set({ narrationLanguage }),
      toggleNarrationLanguage: () =>
        set((state) => ({ narrationLanguage: state.narrationLanguage === "en" ? "hinglish" : "en" })),
      setVoiceURI: (voiceURI) => set({ voiceURI }),
      toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      setTeacherMode: (teacherMode) => set({ teacherMode }),
      toggleTeacherMode: () => set((state) => ({ teacherMode: !state.teacherMode })),
    }),
    {
      name: "volt.settings.v1",
      version: 1,
      partialize: (state) => ({
        soundEnabled: state.soundEnabled,
        voiceEnabled: state.voiceEnabled,
        narrationLanguage: state.narrationLanguage,
        voiceURI: state.voiceURI,
        theme: state.theme,
      }),
    },
  ),
);

interface FeedbackStore {
  entries: Record<string, FeedbackEntry>;
  save: (entry: FeedbackEntry) => void;
  remove: (lessonId: string, screenId: string) => void;
  clearLesson: (lessonId: string) => void;
  clearAll: () => void;
}

export const useFeedbackStore = create<FeedbackStore>()(
  persist(
    (set) => ({
      entries: {},
      save: (entry) =>
        set((state) => ({
          entries: { ...state.entries, [feedbackKey(entry.lessonId, entry.screenId)]: entry },
        })),
      remove: (lessonId, screenId) =>
        set((state) => {
          const entries = { ...state.entries };
          delete entries[feedbackKey(lessonId, screenId)];
          return { entries };
        }),
      clearLesson: (lessonId) =>
        set((state) => ({
          entries: Object.fromEntries(
            Object.entries(state.entries).filter(([, entry]) => entry.lessonId !== lessonId),
          ),
        })),
      clearAll: () => set({ entries: {} }),
    }),
    {
      name: "volt.feedback.v1",
      version: 1,
    },
  ),
);

interface SyncStore {
  key: string | null;
  lastSyncedAt: string | null;
  setKey: (key: string | null) => void;
  setLastSyncedAt: (at: string | null) => void;
}

export const useSyncStore = create<SyncStore>()(
  persist(
    (set) => ({
      key: null,
      lastSyncedAt: null,
      setKey: (key) => set({ key }),
      setLastSyncedAt: (lastSyncedAt) => set({ lastSyncedAt }),
    }),
    {
      name: "volt.sync.v1",
      version: 1,
    },
  ),
);
