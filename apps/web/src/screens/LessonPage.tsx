import type { Lesson, Screen } from "@volt/schema";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, FlameIcon, PlayIcon, PresentationIcon, RotateIcon, SparkleIcon, VolumeOffIcon } from "@/components/icons";
import { Button } from "@/components/Button";
import { ButtonLink } from "@/components/ButtonLink";
import { Confetti } from "@/components/Confetti";
import { ConfusingButton, TeacherFeedbackButton } from "@/components/Feedback";
import { ProgressSegments } from "@/components/ProgressSegments";
import { SoundThemeToggles } from "@/components/Toggles";
import { Volt, type VoltMood } from "@/components/Volt";
import { VoltBubble } from "@/components/VoltBubble";
import { loadLesson, loadManifest, type LessonMeta } from "@/lib/content";
import { BADGES, computeStreak, getLevelInfo, type BadgeDef } from "@/lib/gamification";
import { playComplete, playCorrect, speak, stopSpeaking, unlockAudio } from "@/lib/sound";
import { useProgressStore, useSettingsStore, type Reward, type SolveOutcome } from "@/lib/store";
import { cn } from "@/lib/cn";
import { ExamScreen } from "@/screens/ExamScreen";
import { ExplainScreen } from "@/screens/ExplainScreen";
import { ExploreScreen } from "@/screens/ExploreScreen";
import { McqQuestion } from "@/screens/McqQuestion";
import { NumericQuestion } from "@/screens/NumericQuestion";
import { OrderScreen } from "@/screens/OrderScreen";

const FALLBACK_SAY = "Let's go — one idea at a time.";
const FALLBACK_SAY_HI = "Chalo shuru karein — ek-ek idea karte hain.";

function screenHeading(screen: Screen): string {
  switch (screen.type) {
    case "explain":
      return screen.title ?? "Explanation";
    case "exam":
      return screen.question.prompt;
    default:
      return screen.prompt;
  }
}

function renderScreen(screen: Screen, actions: { onSolved: (outcome: SolveOutcome) => Reward; onNext: () => void; setMood: (mood: VoltMood) => void; teacherMode: boolean }) {
  switch (screen.type) {
    case "explain":
      return <ExplainScreen key={screen.id} screen={screen} {...actions} />;
    case "explore":
      return <ExploreScreen key={screen.id} screen={screen} {...actions} />;
    case "predict":
      return (
        <div key={screen.id}>
          <McqQuestion prompt={screen.prompt} options={screen.options} hint={screen.hint} {...actions} />
        </div>
      );
    case "order":
      return <OrderScreen key={screen.id} screen={screen} {...actions} />;
    case "numeric":
      return (
        <div key={screen.id}>
          <NumericQuestion
            prompt={screen.prompt}
            unit={screen.unit}
            answer={screen.answer}
            tolerance={screen.tolerance}
            hints={screen.hints}
            commonSlips={screen.commonSlips}
            explanation={screen.explanation}
            {...actions}
          />
        </div>
      );
    case "exam":
      return <ExamScreen key={screen.id} screen={screen} {...actions} />;
  }
}

export function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();
  const [meta, setMeta] = useState<LessonMeta | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [mood, setMood] = useState<VoltMood>("idle");
  const [lastReward, setLastReward] = useState<Reward | null>(null);
  const [finished, setFinished] = useState(false);
  const [toast, setToast] = useState<BadgeDef | null>(null);
  const toastTimer = useRef<number | null>(null);

  const recordScreen = useProgressStore((state) => state.recordScreen);
  const lessonProgress = useProgressStore((state) => (lesson ? state.lessons[lesson.id] : undefined));
  const totalXp = useProgressStore((state) => state.totalXp);
  const activity = useProgressStore((state) => state.activity);
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);
  const voiceEnabled = useSettingsStore((state) => state.voiceEnabled);
  const narrationLanguage = useSettingsStore((state) => state.narrationLanguage);
  const teacherMode = useSettingsStore((state) => state.teacherMode);
  const toggleTeacherMode = useSettingsStore((state) => state.toggleTeacherMode);

  useEffect(() => {
    let cancelled = false;
    setMeta(null);
    setLesson(null);
    setError(null);
    setIndex(0);
    setFinished(false);
    setLastReward(null);
    setMood("idle");

    loadManifest()
      .then((lessons) => {
        const found = lessons.find((item) => item.id === lessonId);
        if (!found) throw new Error("We couldn't find that lesson.");
        if (cancelled) return;
        setMeta(found);
        return loadLesson(found);
      })
      .then((loaded) => {
        if (!loaded || cancelled) return;
        setLesson(loaded);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Something went wrong while loading the lesson.");
      });

    return () => {
      cancelled = true;
    };
  }, [lessonId]);

  const screens = lesson?.screens ?? [];
  const current = screens[index];
  const doneCount = useMemo(() => {
    if (!lesson || !lessonProgress) return 0;
    return lesson.screens.filter((screen) => Boolean(lessonProgress.screens[screen.id])).length;
  }, [lesson, lessonProgress]);

  const sayText =
    narrationLanguage === "hinglish"
      ? (current?.sayHi ?? current?.say ?? FALLBACK_SAY_HI)
      : (current?.say ?? FALLBACK_SAY);

  // Volt reads each screen's line aloud in the chosen language. Teacher mode is always silent.
  useEffect(() => {
    if (!lesson || finished || teacherMode) return;
    if (soundEnabled && voiceEnabled) speak(sayText, narrationLanguage);
    return () => {
      stopSpeaking();
    };
  }, [lesson, index, finished, sayText, narrationLanguage, soundEnabled, voiceEnabled, teacherMode]);

  useEffect(() => {
    if (!finished) return;
    playComplete();
    setMood("celebrate");
    return () => {
      stopSpeaking();
    };
  }, [finished]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const setMoodSafe = useCallback((next: VoltMood) => setMood(next), []);

  const handleSolved = useCallback(
    (outcome: SolveOutcome): Reward => {
      if (!lesson || !current) {
        return { xpGained: 0, screenXp: 0, bonusXp: 0, newBadges: [], leveledUp: false, levelName: getLevelInfo(totalXp).name };
      }
      const reward = recordScreen({
        lessonId: lesson.id,
        screenId: current.id,
        screenType: current.type,
        screenTotal: lesson.screens.length,
        outcome,
      });
      setLastReward(reward);
      if (reward.newBadges[0]) {
        setToast(reward.newBadges[0]);
        if (toastTimer.current) window.clearTimeout(toastTimer.current);
        toastTimer.current = window.setTimeout(() => setToast(null), 4200);
      }
      return reward;
    },
    [lesson, current, recordScreen, totalXp],
  );

  const handleNext = useCallback(() => {
    setLastReward(null);
    setMood("idle");
    if (!lesson) return;
    if (index + 1 >= lesson.screens.length) {
      setFinished(true);
      return;
    }
    setIndex(index + 1);
    window.scrollTo({ top: 0 });
  }, [lesson, index]);

  /** Teacher mode can jump screens without solving them. */
  const goToScreen = useCallback(
    (target: number) => {
      if (!lesson) return;
      setLastReward(null);
      setMood("idle");
      if (target >= lesson.screens.length) {
        setFinished(true);
        return;
      }
      setIndex(Math.max(0, target));
      window.scrollTo({ top: 0 });
    },
    [lesson],
  );

  // Projector navigation: ← and → move between screens.
  useEffect(() => {
    if (!teacherMode || finished) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true'], [role='dialog']")) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToScreen(index + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToScreen(index - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [teacherMode, finished, index, goToScreen]);

  const replaySay = () => {
    unlockAudio();
    speak(sayText, narrationLanguage);
  };

  if (error) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border-2 border-ink/10 bg-white p-6 text-center dark:border-white/10 dark:bg-ink-soft">
          <Volt mood="oops" className="mx-auto h-28 w-28" />
          <h1 className="mt-3 text-2xl font-black">Oh no, a short circuit</h1>
          <p className="mt-2 text-sm font-bold text-ink/60 dark:text-cream/60">{error}</p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button variant="secondary" onClick={() => navigate(0)}>
              <RotateIcon className="h-4 w-4" /> Try again
            </Button>
            <ButtonLink to="/">Back to lessons</ButtonLink>
          </div>
        </div>
      </main>
    );
  }

  if (!meta || !lesson) {
    return (
      <main className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-6">
        <div className="h-10 w-40 animate-pulse rounded-full bg-ink/10 dark:bg-white/10" />
        <div className="mt-8 h-24 w-full animate-pulse rounded-3xl bg-ink/10 dark:bg-white/10" />
        <div className="mt-6 h-12 w-3/4 animate-pulse rounded-2xl bg-ink/10 dark:bg-white/10" />
        <div className="mt-4 h-40 w-full animate-pulse rounded-3xl bg-ink/10 dark:bg-white/10" />
      </main>
    );
  }

  if (finished) {
    return (
      <CompletionView
        lesson={lesson}
        meta={meta}
        finalReward={lastReward}
        onReplay={() => {
          setIndex(0);
          setFinished(false);
          setLastReward(null);
          setMood("idle");
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  if (!current) return null;

  return (
    <div className="min-h-dvh pb-40" data-teacher={teacherMode ? "true" : undefined}>
      <header className="sticky top-0 z-20 border-b border-ink/10 bg-cream/90 backdrop-blur dark:border-white/10 dark:bg-ink/90">
        <div className={cn("mx-auto w-full px-4 py-3", teacherMode ? "max-w-5xl" : "max-w-3xl")}>
          <div className="flex items-center gap-3">
            <Link
              to={`/class/${meta.class}/${meta.subject}/${meta.chapter}`}
              aria-label="Back to chapter"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink/10 bg-white text-ink transition hover:border-ink/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:border-white/10 dark:bg-ink-soft dark:text-cream"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold sm:text-base">{lesson.title}</p>
              <ProgressSegments total={screens.length} done={doneCount} current={index} className="mt-1.5" />
            </div>
            <span className="hidden shrink-0 rounded-full bg-ink px-2.5 py-1 text-xs font-extrabold text-volt sm:inline-block dark:bg-volt dark:text-ink">
              {index + 1} / {screens.length}
            </span>
            {teacherMode ? (
              <span
                title="Teacher mode is always silent"
                className="hidden items-center gap-1 rounded-full bg-ink/10 px-2.5 py-1 text-xs font-extrabold text-ink/60 dark:bg-white/10 dark:text-cream/60 sm:inline-flex"
              >
                <VolumeOffIcon className="h-3.5 w-3.5" /> Silent
              </span>
            ) : null}
            <button
              type="button"
              onClick={toggleTeacherMode}
              aria-pressed={teacherMode}
              aria-label={teacherMode ? "Exit teacher mode" : "Enter teacher mode"}
              title={teacherMode ? "Exit teacher mode" : "Teacher mode: projector layout, silent, arrow-key navigation"}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border-2 px-2.5 text-sm font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 sm:px-3",
                teacherMode
                  ? "border-ink bg-ink text-volt dark:border-volt dark:bg-volt dark:text-ink"
                  : "border-ink/10 bg-white text-ink hover:border-ink/30 dark:border-white/10 dark:bg-ink-soft dark:text-cream dark:hover:border-white/30",
              )}
            >
              <PresentationIcon className="h-4 w-4" />
              <span className="hidden sm:inline">{teacherMode ? "Exit" : "Teach"}</span>
            </button>
            <SoundThemeToggles showSound={!teacherMode} />
          </div>

          {teacherMode ? (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-2 dark:border-white/10">
              <p className="text-xs font-extrabold uppercase tracking-wide text-ink/45 dark:text-cream/45">
                Teacher mode
                <span className="hidden sm:inline"> · ← → to move · explanations hidden until revealed</span>
              </p>
              <div className="flex items-center gap-2">
                <TeacherFeedbackButton lessonId={lesson.id} />
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => goToScreen(index - 1)}
                  disabled={index === 0}
                  aria-label="Previous screen"
                >
                  <ArrowLeftIcon className="h-4 w-4" /> Prev
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => goToScreen(index + 1)}
                  aria-label="Next screen"
                >
                  Next <ArrowRightIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </header>

      <main className={cn("mx-auto w-full px-4 pt-5 sm:pt-7", teacherMode ? "teacher-canvas max-w-5xl" : "max-w-3xl")}>
        <VoltBubble text={sayText} mood={mood} onReplay={!teacherMode && voiceEnabled ? replaySay : undefined} />
        <div key={current.id} className="anim-fade">
          {renderScreen(current, { onSolved: handleSolved, onNext: handleNext, setMood: setMoodSafe, teacherMode })}
        </div>
        {!teacherMode ? (
          <ConfusingButton
            lessonId={lesson.id}
            screenId={current.id}
            screenType={current.type}
            screenTitle={screenHeading(current)}
          />
        ) : null}
      </main>

      {toast ? (
        <div className="anim-slide-up fixed right-4 top-20 z-40 flex items-center gap-3 rounded-2xl border-2 border-ink/15 bg-white px-4 py-3 shadow-lg dark:border-white/15 dark:bg-ink-soft">
          <span className="text-2xl" aria-hidden="true">
            {toast.emoji}
          </span>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wide text-ink/50 dark:text-cream/50">Badge earned</p>
            <p className="text-sm font-black">{toast.title}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function CompletionView({
  lesson,
  meta,
  finalReward,
  onReplay,
}: {
  lesson: Lesson;
  meta: LessonMeta;
  finalReward: Reward | null;
  onReplay: () => void;
}) {
  const progress = useProgressStore((state) => state.lessons[lesson.id]);
  const totalXp = useProgressStore((state) => state.totalXp);
  const activity = useProgressStore((state) => state.activity);
  const badges = useProgressStore((state) => state.badges);
  const level = getLevelInfo(totalXp);
  const streak = computeStreak(activity);
  const earnedThisLesson = Object.values(progress?.screens ?? {});
  const lessonXp = earnedThisLesson.reduce((sum, item) => sum + item.xp, 0) + 25;
  const firstTryCount = earnedThisLesson.filter((item) => item.firstTry).length;
  const newlyEarned = finalReward?.newBadges ?? [];
  const earnedBadges = BADGES.filter((badge) => badges[badge.id]);

  return (
    <div className="relative min-h-dvh pb-16">
      <Confetti />
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4">
        <Link
          to={`/class/${meta.class}/${meta.subject}/${meta.chapter}`}
          className="inline-flex items-center gap-2 rounded-full border-2 border-ink/10 bg-white px-3 py-1.5 text-sm font-extrabold transition hover:border-ink/30 dark:border-white/10 dark:bg-ink-soft"
        >
          <ArrowLeftIcon className="h-4 w-4" /> Back to chapter
        </Link>
        <SoundThemeToggles />
      </header>

      <main className="mx-auto w-full max-w-3xl px-4">
        <section className="anim-pop relative overflow-hidden rounded-4xl border-2 border-ink bg-volt p-6 text-ink shadow-[0_6px_0_0_#0e1b2c] sm:p-8">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <Volt mood="celebrate" className="h-32 w-32 shrink-0 sm:h-40 sm:w-40" />
            <div className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-widest text-ink/60">Lesson complete</p>
              <h1 className="mt-1 text-balance text-3xl font-black leading-tight sm:text-4xl">{lesson.title}</h1>
              <p className="mt-2 text-sm font-bold text-ink/70 sm:text-base">
                {firstTryCount === earnedThisLesson.length
                  ? "Every screen solved first try. Flawless!"
                  : `${firstTryCount} of ${earnedThisLesson.length} screens solved first try — replay anytime to sharpen up.`}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="XP this lesson" value={`+${lessonXp}`} highlight />
            <Stat label="Total XP" value={totalXp} />
            <Stat label="Level" value={level.name} />
            <Stat label="Streak" value={`${streak} day${streak === 1 ? "" : "s"}`} icon={<FlameIcon className="h-4 w-4" />} />
          </div>

          <div className="mt-4 rounded-2xl border-2 border-ink/15 bg-white/70 px-4 py-3">
            <div className="flex items-center justify-between gap-2 text-sm font-extrabold">
              <span>{level.name}</span>
              <span className="text-ink/60">
                {level.nextName ? `${level.nextXp != null ? level.nextXp - totalXp : 0} XP to ${level.nextName}` : "Top rank reached"}
              </span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-ink/10">
              <div className="h-full rounded-full bg-ink transition-all" style={{ width: `${Math.round(level.progress * 100)}%` }} />
            </div>
          </div>
        </section>

        {newlyEarned.length > 0 ? (
          <section className="mt-6">
            <h2 className="mb-3 text-lg font-black">New badges unlocked</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {newlyEarned.map((badge) => (
                <div
                  key={badge.id}
                  className="anim-pop flex items-center gap-3 rounded-2xl border-2 border-volt-deep/50 bg-white px-4 py-3 dark:border-volt-deep/40 dark:bg-ink-soft"
                >
                  <span className="text-3xl" aria-hidden="true">
                    {badge.emoji}
                  </span>
                  <div>
                    <p className="font-black">{badge.title}</p>
                    <p className="text-sm font-bold text-ink/60 dark:text-cream/60">{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {finalReward ? (
          <section className="mt-6 flex items-start gap-3 rounded-3xl border-2 border-mint/50 bg-mint/10 px-4 py-4">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint text-ink">
              <CheckIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="font-extrabold">Exam Corner cleared!</p>
              <p className="text-sm font-bold text-ink/65 dark:text-cream/65">
                {finalReward.bonusXp > 0
                  ? `+${finalReward.bonusXp} XP lesson bonus added. `
                  : ""}
                You're now {level.nextName ? `${level.nextXp != null ? level.nextXp - totalXp : 0} XP away from ${level.nextName}` : "at the top rank"}.
              </p>
            </div>
          </section>
        ) : null}

        <section className="mt-6 rounded-3xl border-2 border-ink/10 bg-white p-5 dark:border-white/10 dark:bg-ink-soft">
          <h2 className="flex items-center gap-2 text-lg font-black">
            <SparkleIcon className="h-5 w-5 text-volt-deep" /> Sources & attribution
          </h2>
          <p className="mt-1 text-sm font-bold text-ink/55 dark:text-cream/55">
            Questions are adapted to board patterns — never copied verbatim. Lesson content is CC BY-SA 4.0.
          </p>
          <ul className="mt-3 space-y-2">
            {lesson.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-sm font-extrabold text-sky underline-offset-2 hover:underline"
                >
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs font-bold text-ink/45 dark:text-cream/45">
            {meta.board.toUpperCase()} Class {meta.class} {meta.subject} · {lesson.chapter.replace(/-/g, " ")} · Review: {lesson.review.status}
          </p>
        </section>

        {earnedBadges.length > 0 ? (
          <section className="mt-6">
            <h2 className="mb-3 text-lg font-black">Your badge shelf</h2>
            <div className="flex flex-wrap gap-2">
              {earnedBadges.map((badge) => (
                <span
                  key={badge.id}
                  title={badge.description}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-volt-deep/40 bg-volt/20 px-3 py-1.5 text-sm font-extrabold"
                >
                  <span aria-hidden="true">{badge.emoji}</span> {badge.title}
                </span>
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink to="/" size="lg" className="flex-1">
            <PlayIcon className="h-5 w-5" /> Back to lessons
          </ButtonLink>
          <Button variant="secondary" size="lg" onClick={onReplay} className="flex-1">
            <RotateIcon className="h-5 w-5" /> Replay lesson
          </Button>
        </div>
      </main>
    </div>
  );
}

function Stat({
  label,
  value,
  highlight = false,
  icon,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
  icon?: ReactNode;
}) {
  return (
    <div className={cn("rounded-2xl border-2 border-ink/15 bg-white/70 px-3 py-2.5", highlight && "border-ink/25 bg-white")}>
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink/55">{label}</p>
      <p className="mt-0.5 flex items-center gap-1 text-base font-black leading-tight sm:text-lg">
        {icon}
        {value}
      </p>
    </div>
  );
}
