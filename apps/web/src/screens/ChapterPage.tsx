import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { Breadcrumbs, SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/Button";
import { ButtonLink } from "@/components/ButtonLink";
import { Volt } from "@/components/Volt";
import { buildSubjectGroup, parseClassId, parseSubjectId, subjectPath, SUBJECT_INFO } from "@/lib/catalog";
import { loadIntros, type IntroMeta } from "@/lib/content";
import { useProgressStore } from "@/lib/store";
import { useManifest } from "@/lib/useManifest";
import { cn } from "@/lib/cn";

export function ChapterPage() {
  const { classId: classParam, subject: subjectParam, chapterId } = useParams<{ classId: string; subject: string; chapterId: string }>();
  const classId = parseClassId(classParam);
  const subjectId = parseSubjectId(subjectParam);
  const { lessons, error, reload } = useManifest();
  const progress = useProgressStore((state) => state.lessons);
  const [intros, setIntros] = useState<IntroMeta[]>([]);

  useEffect(() => {
    let cancelled = false;
    loadIntros()
      .then((items) => {
        if (!cancelled) setIntros(items);
      })
      .catch(() => {
        // The chapter still works without an introduction.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const chapter = useMemo(() => {
    if (!lessons || !subjectId) return null;
    const subject = buildSubjectGroup(subjectId, lessons.filter((lesson) => lesson.class === classId));
    return subject.chapters.find((item) => item.id === chapterId) ?? null;
  }, [lessons, subjectId, classId, chapterId]);

  const subjectName = subjectId ? SUBJECT_INFO[subjectId].name : "Subject";
  const chapterIntro = intros.find((item) => item.class === classId && item.subject === subjectId && item.chapter === chapterId);

  if (!classId || !subjectId) {
    return (
      <div className="min-h-dvh">
        <SiteHeader />
        <main className="mx-auto w-full max-w-3xl px-4 py-10 text-center">
          <Volt mood="thinking" className="mx-auto h-28 w-28" />
          <h1 className="mt-4 text-2xl font-black">That chapter isn&apos;t here</h1>
          <p className="mt-2 text-sm font-bold text-ink/60 dark:text-cream/60">Pick a class and subject from the home page.</p>
          <ButtonLink to="/" size="lg" className="mt-6">
            Back to home
          </ButtonLink>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-dvh">
        <SiteHeader />
        <main className="mx-auto w-full max-w-3xl px-4 py-10 text-center">
          <p className="font-extrabold">{error}</p>
          <Button variant="secondary" onClick={reload} className="mt-3">
            Try again
          </Button>
        </main>
      </div>
    );
  }

  if (!lessons) {
    return (
      <div className="min-h-dvh">
        <SiteHeader />
        <main className="mx-auto w-full max-w-3xl px-4 py-10">
          <div className="mx-auto h-10 w-56 animate-pulse rounded-full bg-ink/10 dark:bg-white/10" />
          <div className="mt-6 h-24 w-full animate-pulse rounded-3xl bg-ink/10 dark:bg-white/10" />
          <div className="mt-4 h-40 w-full animate-pulse rounded-3xl bg-ink/10 dark:bg-white/10" />
        </main>
      </div>
    );
  }

  if (!chapter) {
    return (
      <div className="min-h-dvh">
        <SiteHeader />
        <main className="mx-auto w-full max-w-3xl px-4 py-10 text-center">
          <Volt mood="thinking" className="mx-auto h-28 w-28" />
          <h1 className="mt-4 text-2xl font-black">That chapter isn&apos;t published yet</h1>
          <p className="mt-2 text-sm font-bold text-ink/60 dark:text-cream/60">It may still be a draft. Try another chapter from {subjectName}.</p>
          <ButtonLink to={subjectPath(classId, subjectId)} size="lg" className="mt-6">
            Back to {subjectName}
          </ButtonLink>
        </main>
      </div>
    );
  }

  const done = chapter.lessons.reduce(
    (sum, lesson) => sum + Math.min(lesson.screenCount, Object.keys(progress[lesson.id]?.screens ?? {}).length),
    0,
  );
  const percent = chapter.screenCount > 0 ? Math.round((done / chapter.screenCount) * 100) : 0;

  return (
    <div className="min-h-dvh">
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl px-4 pb-16">
        <Breadcrumbs
          items={[
            { label: "Home", to: classId === 12 ? "/" : `/?class=${classId}` },
            { label: `Class ${classId}`, to: `/?class=${classId}` },
            { label: subjectName, to: subjectPath(classId, subjectId) },
            { label: chapter.title },
          ]}
        />

        <section className="mt-4 rounded-4xl border-2 border-ink border-b-[6px] border-ink/15 bg-ink-soft p-6 text-cream sm:p-8">
          <p className="text-xs font-extrabold uppercase tracking-widest text-volt">Chapter</p>
          <h1 className="mt-1 text-balance text-3xl font-black leading-tight sm:text-4xl">{chapter.title}</h1>
          {chapter.blurb ? <p className="mt-2 max-w-2xl text-sm font-bold leading-relaxed text-cream/70 sm:text-base">{chapter.blurb}</p> : null}

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <div className="min-w-[200px] flex-1">
              <div className="flex items-center justify-between text-xs font-extrabold text-cream/60">
                <span>{percent}% complete</span>
                <span>
                  {done}/{chapter.screenCount} screens
                </span>
              </div>
              <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-volt transition-all" style={{ width: `${percent}%` }} />
              </div>
            </div>
            <p className="text-sm font-bold text-cream/60">
              {chapter.lessons.length} lesson{chapter.lessons.length === 1 ? "" : "s"} · {chapter.minutes} min total
            </p>
          </div>
        </section>

        {chapterIntro ? (
          <section
            aria-labelledby="intro-heading"
            className="mt-6 flex flex-col gap-4 rounded-3xl border-2 border-volt/80 bg-volt/15 p-5 sm:flex-row sm:items-center sm:p-6 dark:border-volt/40 dark:bg-volt/10"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-ink/15 bg-volt text-xl font-black text-ink dark:border-white/15">
              ★
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-ink/55 dark:text-cream/55">
                Start here · before Lesson 1
              </p>
              <h2 id="intro-heading" className="mt-0.5 text-xl font-black leading-snug">
                {chapterIntro.title}
              </h2>
              <p className="mt-1 text-sm font-bold leading-relaxed text-ink/65 dark:text-cream/65">{chapterIntro.tagline}</p>
              <p className="mt-1 text-xs font-extrabold text-ink/45 dark:text-cream/45">
                {chapterIntro.estimatedMinutes} min · animated basics, units and words explained from scratch
              </p>
            </div>
            <ButtonLink to={`/intro/${chapterIntro.id}`} size="lg" className="shrink-0">
              Read introduction <ArrowRightIcon className="h-5 w-5" />
            </ButtonLink>
          </section>
        ) : null}

        <section className="mt-8" aria-labelledby="lessons-heading">
          <div className="mb-4 flex items-end justify-between gap-3">
            <h2 id="lessons-heading" className="text-2xl font-black">
              Lessons
            </h2>
            <span className="hidden text-xs font-extrabold uppercase tracking-wide text-ink/45 sm:inline dark:text-cream/45">Every lesson ends with Exam Corner</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {chapter.lessons.map((lesson, lessonIndex) => {
              const entry = progress[lesson.id];
              const screenDone = Math.min(lesson.screenCount, Object.keys(entry?.screens ?? {}).length);
              const lessonPercent = lesson.screenCount > 0 ? Math.round((screenDone / lesson.screenCount) * 100) : 0;
              const status = entry?.completedAt ? "done" : screenDone > 0 ? "started" : "new";
              return (
                <Link
                  key={lesson.id}
                  to={`/lesson/${lesson.id}`}
                  className="group relative flex flex-col rounded-3xl border-2 border-ink/10 bg-white p-5 transition hover:-translate-y-0.5 hover:border-ink/35 hover:shadow-[0_5px_0_0_rgba(14,27,44,0.85)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:border-white/10 dark:bg-ink-soft dark:hover:border-white/35 dark:hover:shadow-[0_5px_0_0_rgba(255,255,255,0.2)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-2xl border-2 text-lg font-black",
                        status === "done" ? "border-mint bg-mint text-ink" : "border-ink/15 bg-volt/25 text-ink dark:border-white/15",
                      )}
                    >
                      {status === "done" ? <CheckIcon className="h-5 w-5" /> : lessonIndex + 1}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide",
                        status === "done"
                          ? "bg-mint/20 text-ink dark:text-mint"
                          : status === "started"
                            ? "bg-volt/30 text-ink dark:bg-volt/20 dark:text-volt"
                            : "bg-ink/5 text-ink/55 dark:bg-white/10 dark:text-cream/55",
                      )}
                    >
                      {status === "done" ? "Completed" : status === "started" ? "In progress" : "Not started"}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-black leading-snug">{lesson.title}</h3>
                  <p className="mt-1 text-sm font-bold text-ink/55 dark:text-cream/55">
                    {lesson.screenCount} screens · {lesson.estimatedMinutes} min
                  </p>

                  <div className="mt-auto pt-5">
                    <div className="h-2 overflow-hidden rounded-full bg-ink/10 dark:bg-white/10">
                      <div
                        className={cn("h-full rounded-full transition-all", status === "done" ? "bg-mint" : "bg-volt-deep")}
                        style={{ width: `${lessonPercent}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs font-extrabold text-ink/55 dark:text-cream/55">
                      <span>
                        {screenDone}/{lesson.screenCount} done
                      </span>
                      <span className="inline-flex items-center gap-1 text-ink transition group-hover:gap-2 dark:text-cream">
                        {status === "new" ? "Start" : status === "started" ? "Continue" : "Replay"} <ArrowRightIcon className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
