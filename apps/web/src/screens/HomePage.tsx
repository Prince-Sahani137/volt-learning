import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowRightIcon, FlameIcon, PlayIcon, SparkleIcon } from "@/components/icons";
import { Button } from "@/components/Button";
import { ButtonLink } from "@/components/ButtonLink";
import { SiteHeader } from "@/components/SiteHeader";
import { Volt } from "@/components/Volt";
import { buildClassGroup, CLASS_OPTIONS, parseClassId, subjectPath, type ClassGroup, type ClassId, type SubjectGroup } from "@/lib/catalog";
import { BADGES, computeStreak, getLevelInfo } from "@/lib/gamification";
import { useProgressStore } from "@/lib/store";
import { useManifest } from "@/lib/useManifest";
import { cn } from "@/lib/cn";

function subjectDoneScreens(subject: SubjectGroup, screens: Record<string, { screens?: Record<string, unknown> }>): number {
  return subject.chapters.reduce(
    (sum, chapter) =>
      sum +
      chapter.lessons.reduce((chapterSum, lesson) => chapterSum + Math.min(lesson.screenCount, Object.keys(screens[lesson.id]?.screens ?? {}).length), 0),
    0,
  );
}

export function HomePage() {
  const { lessons, error, reload } = useManifest();
  const [searchParams, setSearchParams] = useSearchParams();

  const progressLessons = useProgressStore((state) => state.lessons);
  const totalXp = useProgressStore((state) => state.totalXp);
  const activity = useProgressStore((state) => state.activity);
  const badges = useProgressStore((state) => state.badges);
  const resetProgress = useProgressStore((state) => state.resetProgress);

  const classId: ClassId = parseClassId(searchParams.get("class") ?? undefined) ?? 12;
  const setClass = (next: ClassId) => {
    setSearchParams(next === 12 ? {} : { class: String(next) }, { replace: true });
  };

  const classGroup: ClassGroup | null = useMemo(() => (lessons ? buildClassGroup(classId, lessons) : null), [lessons, classId]);

  const level = getLevelInfo(totalXp);
  const streak = computeStreak(activity);
  const earnedBadges = useMemo(() => BADGES.filter((badge) => badges[badge.id]), [badges]);

  const nextLesson = useMemo(() => {
    if (!lessons) return null;
    return lessons.find((lesson) => !progressLessons[lesson.id]?.completedAt) ?? lessons[0] ?? null;
  }, [lessons, progressLessons]);

  const totalScreens = lessons?.reduce((sum, lesson) => sum + lesson.screenCount, 0) ?? 0;
  const doneScreens =
    lessons?.reduce((sum, lesson) => sum + Math.min(lesson.screenCount, Object.keys(progressLessons[lesson.id]?.screens ?? {}).length), 0) ?? 0;
  const hasProgress = doneScreens > 0 || totalXp > 0;

  useEffect(() => {
    document.title = "Volt — Learn by doing";
  }, []);

  const handleReset = () => {
    const ok = window.confirm("Reset all your XP, badges, streaks and lesson progress on this device?");
    if (ok) resetProgress();
  };

  return (
    <div className="min-h-dvh">
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl px-4 pb-16">
        <section className="grid gap-5 lg:grid-cols-[1.25fr_1fr] lg:items-stretch">
          <div className="relative overflow-hidden rounded-4xl border-2 border-ink/10 bg-ink-soft p-6 text-cream shadow-[0_6px_0_0_#0e1b2c] sm:p-8 dark:border-white/10 dark:shadow-none">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-volt/25 blur-2xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-sky/20 blur-2xl" />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-volt/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-volt">
                <SparkleIcon className="h-3.5 w-3.5" /> CBSE · Class 10 &amp; 12
              </span>
              <h1 className="mt-4 text-balance text-4xl font-black leading-[1.05] sm:text-5xl">
                Learn by doing.
                <span className="block text-volt">Not by scrolling.</span>
              </h1>
              <p className="mt-4 max-w-md text-base font-bold leading-relaxed text-cream/75 sm:text-lg">
                Pick your class, open a subject and work through a chapter one idea at a time. Class 12 Physics is live; more chapters are on the way.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                {nextLesson ? (
                  <ButtonLink to={`/lesson/${nextLesson.id}`} size="lg" className="sm:w-auto">
                    <PlayIcon className="h-5 w-5" />
                    {hasProgress ? "Continue learning" : "Start learning"}
                  </ButtonLink>
                ) : null}
                <p className="text-sm font-bold text-cream/60">
                  {doneScreens}/{totalScreens || "…"} screens done · no login needed
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-3xl border-2 border-ink/10 bg-white p-5 dark:border-white/10 dark:bg-ink-soft">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wide text-ink/50 dark:text-cream/50">Your level</p>
                  <p className="mt-1 text-2xl font-black leading-tight">{level.name}</p>
                </div>
                <Volt mood="idle" className="h-16 w-16 shrink-0 -mt-2" />
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-ink/10 dark:bg-white/10">
                <div className="h-full rounded-full bg-volt-deep transition-all" style={{ width: `${Math.round(level.progress * 100)}%` }} />
              </div>
              <p className="mt-2 text-sm font-bold text-ink/55 dark:text-cream/55">
                {level.nextName
                  ? `${totalXp} XP · ${level.nextXp != null ? level.nextXp - totalXp : 0} XP to ${level.nextName}`
                  : `${totalXp} XP · top rank reached!`}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-3xl border-2 border-ink/10 bg-white px-4 py-4 dark:border-white/10 dark:bg-ink-soft">
                <p className="text-xs font-extrabold uppercase tracking-wide text-ink/50 dark:text-cream/50">XP</p>
                <p className="mt-1 text-2xl font-black leading-none text-volt-deep">{totalXp}</p>
              </div>
              <div className="rounded-3xl border-2 border-ink/10 bg-white px-4 py-4 dark:border-white/10 dark:bg-ink-soft">
                <p className="flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide text-ink/50 dark:text-cream/50">
                  <FlameIcon className="h-3.5 w-3.5 text-coral" /> Streak
                </p>
                <p className="mt-1 text-2xl font-black leading-none">
                  {streak}
                  <span className="ml-1 text-sm font-extrabold text-ink/50 dark:text-cream/50">day{streak === 1 ? "" : "s"}</span>
                </p>
              </div>
              <div className="rounded-3xl border-2 border-ink/10 bg-white px-4 py-4 dark:border-white/10 dark:bg-ink-soft">
                <p className="text-xs font-extrabold uppercase tracking-wide text-ink/50 dark:text-cream/50">Badges</p>
                <p className="mt-1 text-2xl font-black leading-none">
                  {earnedBadges.length}
                  <span className="ml-0.5 text-sm font-extrabold text-ink/50 dark:text-cream/50">/{BADGES.length}</span>
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10" aria-labelledby="browse-heading">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-volt-deep">Browse</p>
              <h2 id="browse-heading" className="mt-0.5 text-2xl font-black sm:text-3xl">
                Pick your class
              </h2>
            </div>
            <div role="tablist" aria-label="Class" className="inline-flex rounded-full border-2 border-ink/10 bg-white p-1 dark:border-white/10 dark:bg-ink-soft">
              {CLASS_OPTIONS.map((option) => {
                const selected = option.id === classId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setClass(option.id)}
                    className={cn(
                      "rounded-full px-4 py-1.5 text-sm font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50",
                      selected
                        ? "bg-ink text-cream dark:bg-volt dark:text-ink"
                        : "text-ink/55 hover:text-ink dark:text-cream/55 dark:hover:text-cream",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {error ? (
            <div className="rounded-3xl border-2 border-coral/40 bg-coral/10 p-5 text-center">
              <p className="font-extrabold">{error}</p>
              <Button variant="secondary" onClick={reload} className="mt-3">
                Try again
              </Button>
            </div>
          ) : !classGroup ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="h-40 animate-pulse rounded-3xl bg-ink/10 dark:bg-white/10" />
              ))}
            </div>
          ) : (
            <>
              {classGroup.lessonCount === 0 ? (
                <p className="mb-4 rounded-2xl border-2 border-dashed border-ink/15 bg-white/60 px-4 py-3 text-sm font-bold text-ink/60 dark:border-white/15 dark:bg-ink-soft/60 dark:text-cream/60">
                  Nothing published for {classGroup.label} yet — we&apos;re writing it next. Class 12 Physics is ready to play.
                </p>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                {classGroup.subjects.map((subject) => {
                  const available = subject.lessonCount > 0;
                  const chapterCount = subject.chapters.length;
                  const done = subjectDoneScreens(subject, progressLessons);
                  const percent = subject.screenCount > 0 ? Math.round((done / subject.screenCount) * 100) : 0;
                  const body = (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <span className={cn("text-3xl", !available && "grayscale opacity-60")} aria-hidden="true">
                          {subject.info.emoji}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide",
                            available
                              ? "bg-volt/30 text-ink dark:bg-volt/20 dark:text-volt"
                              : "bg-ink/5 text-ink/50 dark:bg-white/10 dark:text-cream/50",
                          )}
                        >
                          {available ? `${chapterCount} chapter${chapterCount === 1 ? "" : "s"}` : "Soon"}
                        </span>
                      </div>
                      <h3 className="mt-3 text-xl font-black">{subject.info.name}</h3>
                      <p className="mt-1 text-sm font-bold leading-relaxed text-ink/55 dark:text-cream/55">{subject.info.blurb}</p>

                      {available ? (
                        <div className="mt-auto pt-4">
                          <div className="h-2 overflow-hidden rounded-full bg-ink/10 dark:bg-white/10">
                            <div className="h-full rounded-full bg-volt-deep transition-all" style={{ width: `${percent}%` }} />
                          </div>
                          <div className="mt-2 flex items-center justify-between text-xs font-extrabold text-ink/55 dark:text-cream/55">
                            <span>
                              {subject.lessonCount} lesson{subject.lessonCount === 1 ? "" : "s"} · {done}/{subject.screenCount} screens
                            </span>
                            <span className="inline-flex items-center gap-1 text-ink transition group-hover:gap-2 dark:text-cream">
                              {done > 0 ? "Continue" : "Open"} <ArrowRightIcon className="h-4 w-4" />
                            </span>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-auto pt-4 text-xs font-extrabold uppercase tracking-wide text-ink/40 dark:text-cream/40">
                          Being written next
                        </p>
                      )}
                    </>
                  );

                  return available ? (
                    <Link
                      key={subject.info.id}
                      to={subjectPath(classId, subject.info.id)}
                      className="group flex flex-col rounded-3xl border-2 border-ink/10 bg-white p-5 transition hover:-translate-y-0.5 hover:border-ink/35 hover:shadow-[0_5px_0_0_rgba(14,27,44,0.85)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:border-white/10 dark:bg-ink-soft dark:hover:border-white/35 dark:hover:shadow-[0_5px_0_0_rgba(255,255,255,0.2)]"
                    >
                      {body}
                    </Link>
                  ) : (
                    <div
                      key={subject.info.id}
                      aria-disabled="true"
                      className="flex flex-col rounded-3xl border-2 border-dashed border-ink/10 bg-white/50 p-5 dark:border-white/10 dark:bg-ink-soft/40"
                    >
                      {body}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        <section className="mt-10 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-3xl border-2 border-ink/10 bg-white p-5 dark:border-white/10 dark:bg-ink-soft">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-black">Badge shelf</h2>
              <span className="text-sm font-extrabold text-ink/50 dark:text-cream/50">
                {earnedBadges.length} of {BADGES.length} earned
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {BADGES.map((badge) => {
                const earned = Boolean(badges[badge.id]);
                return (
                  <div
                    key={badge.id}
                    title={badge.description}
                    className={cn(
                      "flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5",
                      earned
                        ? "border-volt-deep/45 bg-volt/20"
                        : "border-ink/10 bg-cream/60 opacity-60 dark:border-white/10 dark:bg-ink/40",
                    )}
                  >
                    <span className={cn("text-xl", !earned && "grayscale")} aria-hidden="true">
                      {badge.emoji}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold leading-tight">{badge.title}</p>
                      <p className="truncate text-[11px] font-bold text-ink/55 dark:text-cream/55">{badge.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-3xl border-2 border-ink/10 bg-white p-5 dark:border-white/10 dark:bg-ink-soft">
              <h2 className="text-xl font-black">How Volt works</h2>
              <ul className="mt-3 space-y-2.5 text-sm font-bold text-ink/70 dark:text-cream/70">
                <li className="flex gap-2">
                  <span aria-hidden="true">🎯</span> One idea per screen. Try the question before the explanation.
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true">⚡</span> First-try answers and hint-free numerics earn bonus XP.
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true">🔒</span> Progress, XP and badges stay on this device. No account, no tracking.
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true">📶</span> Install Volt from your browser menu to study offline.
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border-2 border-ink/10 bg-white p-5 dark:border-white/10 dark:bg-ink-soft">
              <h2 className="text-lg font-black">Free &amp; open source</h2>
              <p className="mt-1 text-sm font-bold leading-relaxed text-ink/60 dark:text-cream/60">
                Code is licensed AGPL-3.0; lessons are CC BY-SA 4.0. Adapted from CBSE board-pattern questions — never copied verbatim.
              </p>
              {hasProgress ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <ButtonLink to="/data" variant="secondary" size="sm">
                    Your data &amp; sync
                  </ButtonLink>
                  <Button variant="danger" size="sm" onClick={handleReset}>
                    Reset my progress
                  </Button>
                </div>
              ) : (
                <ButtonLink to="/data" variant="secondary" size="sm" className="mt-4">
                  Your data &amp; sync
                </ButtonLink>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink/10 py-6 dark:border-white/10">
        <p className="mx-auto max-w-5xl px-4 text-center text-xs font-bold text-ink/45 dark:text-cream/45">
          Volt · learn by doing · built for CBSE students in India · progress saved locally on this device
        </p>
      </footer>
    </div>
  );
}
