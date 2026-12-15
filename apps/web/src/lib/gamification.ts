import type { ScreenType, WidgetKind } from "@volt/schema";

export const SCREEN_XP: Record<ScreenType, number> = {
  explain: 5,
  explore: 10,
  predict: 10,
  order: 10,
  numeric: 15,
  exam: 20,
};

export const LESSON_BONUS_XP = 25;
export const FIRST_TRY_BONUS = 1.5;

/** XP for completing a screen. First-try (no hints, no wrong attempts) earns a 50% bonus. */
export function screenXp(type: ScreenType, firstTry: boolean): number {
  const base = SCREEN_XP[type];
  return firstTry ? Math.round(base * FIRST_TRY_BONUS) : base;
}

export interface LevelDef {
  name: string;
  minXp: number;
}

export const LEVELS: LevelDef[] = [
  { name: "Curious", minXp: 0 },
  { name: "Chai Thinker", minXp: 60 },
  { name: "Jugaad Engineer", minXp: 140 },
  { name: "Topper in Training", minXp: 240 },
  { name: "Board Boss", minXp: 360 },
  { name: "Concept Master", minXp: 550 },
  { name: "Volt's Favourite", minXp: 800 },
  { name: "Legend of Volt", minXp: 1200 },
];

export interface LevelInfo {
  index: number;
  name: string;
  minXp: number;
  nextXp: number | null;
  nextName: string | null;
  xpIntoLevel: number;
  xpForNext: number;
  progress: number;
}

export function getLevelInfo(totalXp: number): LevelInfo {
  const xp = Math.max(0, totalXp);
  let index = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (xp >= (LEVELS[i]?.minXp ?? Infinity)) index = i;
  }
  const current = LEVELS[index] ?? LEVELS[0]!;
  const next = LEVELS[index + 1];
  const xpIntoLevel = xp - current.minXp;
  const xpForNext = next ? next.minXp - current.minXp : 0;
  return {
    index,
    name: current.name,
    minXp: current.minXp,
    nextXp: next ? next.minXp : null,
    nextName: next ? next.name : null,
    xpIntoLevel,
    xpForNext,
    progress: next ? Math.min(1, xpIntoLevel / xpForNext) : 1,
  };
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
}

export const BADGES: BadgeDef[] = [
  { id: "first-spark", title: "First Spark", description: "Complete your first screen.", emoji: "⚡" },
  { id: "first-lesson", title: "Lesson Finisher", description: "Complete a full lesson.", emoji: "🎓" },
  { id: "charge-master", title: "Charge Master", description: "Finish Charge and conservation.", emoji: "⚛️" },
  { id: "coulomb-crusher", title: "Coulomb Crusher", description: "Finish Coulomb's law.", emoji: "🧲" },
  { id: "field-finder", title: "Field Finder", description: "Finish Superposition and electric fields.", emoji: "🧭" },
  { id: "flux-finder", title: "Flux Finder", description: "Finish Field lines and flux.", emoji: "🌊" },
  { id: "gauss-guru", title: "Gauss Guru", description: "Finish Gauss's law I and II.", emoji: "📦" },
  { id: "flawless", title: "Flawless", description: "Finish a lesson with every screen solved first try.", emoji: "💎" },
  { id: "exam-ready", title: "Exam Ready", description: "Answer an Exam Corner question correctly.", emoji: "🏆" },
  { id: "no-hints-needed", title: "No Hints Needed", description: "Solve a numeric question without revealing a hint.", emoji: "🧠" },
  { id: "explorer", title: "Explorer", description: "Complete explore screens with every widget.", emoji: "🧪" },
  { id: "streak-3", title: "Three in a Row", description: "Reach a 3-day streak.", emoji: "🔥" },
  { id: "streak-7", title: "Week Warrior", description: "Reach a 7-day streak.", emoji: "🚀" },
  { id: "night-owl", title: "Night Owl", description: "Study after 10 pm IST.", emoji: "🦉" },
  { id: "early-bird", title: "Early Bird", description: "Study before 7 am IST.", emoji: "🌅" },
];

export function badgeById(id: string): BadgeDef | undefined {
  return BADGES.find((badge) => badge.id === id);
}

export interface ScreenOutcome {
  type: ScreenType;
  kind?: WidgetKind;
  attempts: number;
  hintsUsed: number;
  firstTry: boolean;
  xp: number;
  completedAt: string;
}

export interface LessonProgress {
  lessonId: string;
  screens: Record<string, ScreenOutcome>;
  completedAt?: string;
  bonusAwarded: boolean;
}

export interface ProgressData {
  lessons: Record<string, LessonProgress>;
  /** Map of IST date key (YYYY-MM-DD) -> number of screens completed that day. */
  activity: Record<string, number>;
  badges: Record<string, string>;
  totalXp: number;
}

export interface BadgeContext {
  lessonCompletedId?: string;
  firstTry: boolean;
  hintsUsed: number;
  screenType: ScreenType;
  widgetKind?: WidgetKind;
  hourIST: number;
}

const IST_TZ = "Asia/Kolkata";

export function istDateKey(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function istHour(date: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: IST_TZ,
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  return Number(parts.find((part) => part.type === "hour")?.value ?? "0");
}

export function addDaysToKey(key: string, delta: number): string {
  const [year, month, day] = key.split("-").map(Number) as [number, number, number];
  const time = Date.UTC(year, month - 1, day) + delta * 86_400_000;
  const date = new Date(time);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

/**
 * Current streak counted in IST. Today counts if active; a day that has not
 * ended yet never breaks the streak. One missed day per rolling 7-day window
 * is bridged automatically (the weekly freeze).
 */
export function computeStreak(activity: Record<string, number>, todayKey: string = istDateKey()): number {
  const active = new Set(
    Object.entries(activity)
      .filter(([, count]) => count > 0)
      .map(([key]) => key),
  );
  let streak = 0;
  let freezeUsedAt: number | null = null;
  for (let i = 0; i < 3650; i += 1) {
    const key = addDaysToKey(todayKey, -i);
    if (active.has(key)) {
      streak += 1;
      continue;
    }
    if (i === 0) continue; // today is still in progress
    if (freezeUsedAt === null || i - freezeUsedAt >= 7) {
      freezeUsedAt = i;
      continue;
    }
    break;
  }
  return streak;
}

export function evaluateBadges(data: ProgressData, ctx: BadgeContext): string[] {
  const earned = new Set<string>();
  const lessons = Object.values(data.lessons);
  const outcomes = lessons.flatMap((lesson) => Object.values(lesson.screens));
  const completed = lessons.filter((lesson) => Boolean(lesson.completedAt));

  if (outcomes.length >= 1) earned.add("first-spark");
  if (completed.length >= 1) earned.add("first-lesson");
  if (completed.some((lesson) => lesson.lessonId.includes("01-charge-and-conservation"))) earned.add("charge-master");
  if (completed.some((lesson) => lesson.lessonId.includes("02-coulombs-law"))) earned.add("coulomb-crusher");
  if (completed.some((lesson) => lesson.lessonId.includes("03-superposition-and-fields"))) earned.add("field-finder");
  if (completed.some((lesson) => lesson.lessonId.includes("04-field-lines-and-flux"))) earned.add("flux-finder");
  if (
    completed.some((lesson) => lesson.lessonId.includes("05-gauss-law-1")) &&
    completed.some((lesson) => lesson.lessonId.includes("06-gauss-law-2"))
  ) {
    earned.add("gauss-guru");
  }
  if (
    completed.some((lesson) => {
      const screens = Object.values(lesson.screens);
      return screens.length > 0 && screens.every((screen) => screen.firstTry);
    })
  ) {
    earned.add("flawless");
  }
  if (outcomes.some((outcome) => outcome.type === "exam")) earned.add("exam-ready");
  if (outcomes.some((outcome) => outcome.type === "numeric" && outcome.hintsUsed === 0)) earned.add("no-hints-needed");

  const exploredKinds = new Set(
    outcomes.filter((outcome) => outcome.type === "explore" && outcome.kind).map((outcome) => outcome.kind),
  );
  if (exploredKinds.size >= 3) earned.add("explorer");

  const streak = computeStreak(data.activity);
  if (streak >= 3) earned.add("streak-3");
  if (streak >= 7) earned.add("streak-7");

  if (ctx.hourIST >= 22 || ctx.hourIST < 4) earned.add("night-owl");
  if (ctx.hourIST >= 4 && ctx.hourIST < 7) earned.add("early-bird");

  return [...earned];
}
