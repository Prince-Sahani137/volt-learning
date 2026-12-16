import { useMemo } from "react";
import { Link, useParams } from "react-router";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { Breadcrumbs, SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/Button";
import { ButtonLink } from "@/components/ButtonLink";
import { Volt } from "@/components/Volt";
import { buildSubjectGroup, chapterPath, parseClassId, parseSubjectId } from "@/lib/catalog";
import { useProgressStore } from "@/lib/store";
import { useManifest } from "@/lib/useManifest";
import { cn } from "@/lib/cn";

export function SubjectPage() {
  const { classId: classParam, subject: subjectParam } = useParams<{ classId: string; subject: string }>();
  const classId = parseClassId(classParam);
  const subjectId = parseSubjectId(subjectParam);
  const { lessons, error, reload } = useManifest();
  const progress = useProgressStore((state) => state.lessons);

  const subject = useMemo(
    () => (lessons && subjectId ? buildSubjectGroup(subjectId, lessons.filter((lesson) => lesson.class === classId)) : null),
    [lessons, subjectId, classId],
  );

  if (!classId || !subjectId) {
    return (
      <div className="min-h-dvh">
        <SiteHeader />
        <main className="mx-auto w-full max-w-3xl px-4 py-10 text-center">
          <Volt mood="thinking" className="mx-auto h-28 w-28" />
          <h1 className="mt-4 text-2xl font-black">That subject isn&apos;t here yet</h1>
          <p className="mt-2 text-sm font-bold text-ink/60 dark:text-cream/60">Head back home and pick a class to see what&apos;s live.</p>
          <ButtonLink to="/" size="lg" className="mt-6">
            Back to home
          </ButtonLink>
        </main>
      </div>
    );
  }

  const classLabel = `Class ${classId}`;
  const done = subject
    ? subject.chapters.reduce(
        (sum, chapter) =>
          sum +
          chapter.lessons.reduce((chapterSum, lesson) => chapterSum + Math.min(lesson.screenCount, Object.keys(progress[lesson.id]?.screens ?? {}).length), 0),
        0,
      )
    : 0;

  return (
    <div className="min-h-dvh">
      <SiteHeader />

      <main className="mx-auto w-full max-w-4xl px-4 pb-16">
        <Breadcrumbs items={[{ label: "Home", to: classId === 12 ? "/" : `/?class=${classId}` }, { label: classLabel }, { label: subject?.info.name ?? "Subject" }]} />

        <section className="mt-4 rounded-4xl border-2 border-ink/10 bg-white p-6 dark:border-white/10 dark:bg-ink-soft sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-volt-deep">
                {classLabel} · CBSE
              </p>
              <h1 className="mt-1 flex items-center gap-2 text-3xl font-black sm:text-4xl">
                <span aria-hidden="true">{subject?.info.emoji}</span>
                {subject?.info.name ?? "Subject"}
              </h1>
              <p className="mt-2 max-w-md text-sm font-bold leading-relaxed text-ink/60 dark:text-cream/60">
                {subject?.info.blurb ?? "Chapters for this subject will appear here."}
              </p>
            </div>
            {subject && subject.lessonCount > 0 ? (
              <div className="flex gap-2 text-center">
                <div className="rounded-2xl border-2 border-ink/10 bg-cream/60 px-4 py-2 dark:border-white/10 dark:bg-ink/40">
                  <p className="text-xl font-black leading-none">{subject.chapters.length}</p>
                  <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wide text-ink/50 dark:text-cream/50">
                    {subject.chapters.length === 1 ? "Chapter" : "Chapters"}
                  </p>
                </div>
                <div className="rounded-2xl border-2 border-ink/10 bg-cream/60 px-4 py-2 dark:border-white/10 dark:bg-ink/40">
                  <p className="text-xl font-black leading-none">{subject.lessonCount}</p>
                  <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wide text-ink/50 dark:text-cream/50">
                    {subject.lessonCount === 1 ? "Lesson" : "Lessons"}
                  </p>
                </div>
                <div className="rounded-2xl border-2 border-ink/10 bg-cream/60 px-4 py-2 dark:border-white/10 dark:bg-ink/40">
                  <p className="text-xl font-black leading-none">{done}</p>
                  <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wide text-ink/50 dark:text-cream/50">Screens done</p>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        <section className="mt-8" aria-labelledby="chapters-heading">
          <div className="mb-4 flex items-end justify-between gap-3">
            <h2 id="chapters-heading" className="text-2xl font-black">
              Chapters
            </h2>
            {subject && subject.lessonCount > 0 ? (
              <span className="text-sm font-extrabold text-ink/50 dark:text-cream/50">
                {subject.lessonCount} lesson{subject.lessonCount === 1 ? "" : "s"} · {subject.chapters.reduce((sum, chapter) => sum + chapter.minutes, 0)} min
              </span>
            ) : null}
          </div>

          {error ? (
            <div className="rounded-3xl border-2 border-coral/40 bg-coral/10 p-5 text-center">
              <p className="font-extrabold">{error}</p>
              <Button variant="secondary" onClick={reload} className="mt-3">
                Try again
              </Button>
            </div>
          ) : !subject ? (
            <div className="space-y-3">
              {Array.from({ length: 2 }, (_, index) => (
                <div key={index} className="h-32 animate-pulse rounded-3xl bg-ink/10 dark:bg-white/10" />
              ))}
            </div>
          ) : subject.chapters.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-ink/15 bg-white/60 p-8 text-center dark:border-white/15 dark:bg-ink-soft/60">
              <Volt mood="thinking" className="mx-auto h-24 w-24" />
              <p className="mt-3 text-lg font-black">{subject.info.name} is being written</p>
              <p className="mt-1 text-sm font-bold text-ink/60 dark:text-cream/60">No chapters are published for {classLabel} {subject.info.name} yet.</p>
              <ButtonLink to="/" variant="secondary" className="mt-5">
                Explore what&apos;s live
              </ButtonLink>
            </div>
          ) : (
            <div className="space-y-3">
              {subject.chapters.map((chapter, index) => {
                const chapterDone = chapter.lessons.reduce(
                  (sum, lesson) => sum + Math.min(lesson.screenCount, Object.keys(progress[lesson.id]?.screens ?? {}).length),
                  0,
                );
                const percent = chapter.screenCount > 0 ? Math.round((chapterDone / chapter.screenCount) * 100) : 0;
                const complete = chapter.lessons.every((lesson) => progress[lesson.id]?.completedAt);
                return (
                  <Link
                    key={chapter.id}
                    to={chapterPath(classId, subjectId, chapter.id)}
                    className="group flex flex-col gap-3 rounded-3xl border-2 border-ink/10 bg-white p-5 transition hover:border-ink/35 hover:shadow-[0_5px_0_0_rgba(14,27,44,0.85)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 sm:flex-row sm:items-center dark:border-white/10 dark:bg-ink-soft dark:hover:border-white/35 dark:hover:shadow-[0_5px_0_0_rgba(255,255,255,0.2)]"
                  >
                    <span
                      className={cn(
                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 text-lg font-black",
                        complete ? "border-mint bg-mint text-ink" : "border-ink/15 bg-volt/25 text-ink dark:border-white/15",
                      )}
                    >
                      {complete ? <CheckIcon className="h-5 w-5" /> : index + 1}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink/45 dark:text-cream/45">
                        Chapter {index + 1}
                      </p>
                      <h3 className="text-lg font-black leading-snug">{chapter.title}</h3>
                      {chapter.blurb ? (
                        <p className="mt-0.5 text-sm font-bold text-ink/55 dark:text-cream/55">{chapter.blurb}</p>
                      ) : null}
                      <div className="mt-3 flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10 dark:bg-white/10">
                          <div className={cn("h-full rounded-full transition-all", complete ? "bg-mint" : "bg-volt-deep")} style={{ width: `${percent}%` }} />
                        </div>
                        <span className="shrink-0 text-xs font-extrabold text-ink/55 dark:text-cream/55">
                          {chapter.lessons.length} lesson{chapter.lessons.length === 1 ? "" : "s"}
                        </span>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-extrabold">
                      {complete ? "Replay" : chapterDone > 0 ? "Continue" : "Start"}
                      <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
