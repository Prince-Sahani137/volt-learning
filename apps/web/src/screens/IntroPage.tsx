import type { ChapterIntro } from "@volt/schema";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeftIcon, ArrowRightIcon, PlayIcon, SparkleIcon, VolumeOffIcon, VolumeOnIcon } from "@/components/icons";
import { AnimationFigure } from "@/components/animations/AnimationFigure";
import { IntroQuickCheck } from "@/components/IntroQuickCheck";
import { Button } from "@/components/Button";
import { ButtonLink } from "@/components/ButtonLink";
import { SoundThemeToggles } from "@/components/Toggles";
import { Volt } from "@/components/Volt";
import { loadIntro, loadIntros, loadManifest, type IntroMeta, type LessonMeta } from "@/lib/content";
import { speakLong, stopSpeaking, unlockAudio } from "@/lib/sound";
import { useSettingsStore } from "@/lib/store";

export function IntroPage() {
  const { introId } = useParams<{ introId: string }>();
  const [meta, setMeta] = useState<IntroMeta | null>(null);
  const [intro, setIntro] = useState<ChapterIntro | null>(null);
  const [lessons, setLessons] = useState<LessonMeta[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const readingRef = useRef(false);

  const soundEnabled = useSettingsStore((state) => state.soundEnabled);
  const voiceEnabled = useSettingsStore((state) => state.voiceEnabled);
  const narrationLanguage = useSettingsStore((state) => state.narrationLanguage);
  const teacherMode = useSettingsStore((state) => state.teacherMode);

  useEffect(() => {
    let cancelled = false;
    setMeta(null);
    setIntro(null);
    setError(null);
    setReading(false);
    readingRef.current = false;

    Promise.all([loadIntros(), loadManifest()])
      .then(([intros, manifest]) => {
        if (cancelled) return;
        setLessons(manifest);
        const found = intros.find((item) => item.id === introId);
        if (!found) throw new Error("We couldn't find that chapter introduction.");
        setMeta(found);
        return loadIntro(found);
      })
      .then((loaded) => {
        if (!loaded || cancelled) return;
        setIntro(loaded);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Something went wrong while loading this introduction.");
      });

    return () => {
      cancelled = true;
      readingRef.current = false;
      stopSpeaking();
    };
  }, [introId]);

  // Read the full teacher-style introduction aloud in the chosen language.
  useEffect(() => {
    if (!intro || teacherMode) return;
    if (soundEnabled && voiceEnabled) {
      const paragraphs = narrationLanguage === "hinglish" ? (intro.narrationHi ?? intro.narration) : intro.narration;
      speakLong(paragraphs, narrationLanguage);
      setReading(true);
      readingRef.current = true;
    }
    return () => {
      readingRef.current = false;
      stopSpeaking();
    };
  }, [intro, narrationLanguage, soundEnabled, voiceEnabled, teacherMode]);

  const toggleRead = () => {
    if (!intro) return;
    unlockAudio();
    if (readingRef.current) {
      stopSpeaking();
      readingRef.current = false;
      setReading(false);
      return;
    }
    const paragraphs = narrationLanguage === "hinglish" ? (intro.narrationHi ?? intro.narration) : intro.narration;
    speakLong(paragraphs, narrationLanguage);
    readingRef.current = true;
    setReading(true);
  };

  if (error) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border-2 border-ink/10 bg-white p-6 text-center dark:border-white/10 dark:bg-ink-soft">
          <Volt mood="oops" className="mx-auto h-28 w-28" />
          <h1 className="mt-3 text-2xl font-black">Oh no, a short circuit</h1>
          <p className="mt-2 text-sm font-bold text-ink/60 dark:text-cream/60">{error}</p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Try again
            </Button>
            <ButtonLink to="/">Back to lessons</ButtonLink>
          </div>
        </div>
      </main>
    );
  }

  if (!meta || !intro) {
    return (
      <main className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-6">
        <div className="h-10 w-40 animate-pulse rounded-full bg-ink/10 dark:bg-white/10" />
        <div className="mt-8 h-24 w-full animate-pulse rounded-3xl bg-ink/10 dark:bg-white/10" />
        <div className="mt-6 h-64 w-full animate-pulse rounded-3xl bg-ink/10 dark:bg-white/10" />
        <div className="mt-4 h-40 w-full animate-pulse rounded-3xl bg-ink/10 dark:bg-white/10" />
      </main>
    );
  }

  const chapterLink = `/class/${meta.class}/${meta.subject}/${meta.chapter}`;
  const firstLesson = lessons.find(
    (lesson) => lesson.class === meta.class && lesson.subject === meta.subject && lesson.chapter === meta.chapter,
  );

  return (
    <div className="min-h-dvh pb-24">
      <header className="sticky top-0 z-20 border-b border-ink/10 bg-cream/90 backdrop-blur dark:border-white/10 dark:bg-ink/90">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-3">
          <Link
            to={chapterLink}
            aria-label="Back to chapter"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink/10 bg-white text-ink transition hover:border-ink/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:border-white/10 dark:bg-ink-soft dark:text-cream"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-volt-deep dark:text-volt">
              Chapter introduction
            </p>
            <p className="truncate text-sm font-extrabold sm:text-base">{intro.title}</p>
          </div>
          {teacherMode ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ink/10 px-2.5 py-1 text-xs font-extrabold text-ink/60 dark:bg-white/10 dark:text-cream/60">
              <VolumeOffIcon className="h-3.5 w-3.5" /> Silent
            </span>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              onClick={toggleRead}
              aria-pressed={reading}
              className="shrink-0"
            >
              {reading ? <VolumeOffIcon className="h-4 w-4" /> : <VolumeOnIcon className="h-4 w-4" />}
              <span className="hidden sm:inline">{reading ? "Stop reading" : "Read aloud"}</span>
              <span className="sm:hidden">{reading ? "Stop" : "Listen"}</span>
            </Button>
          )}
          <SoundThemeToggles showSound={!teacherMode} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 pt-5 sm:pt-7">
        <section className="rounded-4xl border-2 border-ink border-b-[6px] border-ink/15 bg-ink-soft p-6 text-cream sm:p-8">
          <p className="text-xs font-extrabold uppercase tracking-widest text-volt">Start here · before Lesson 1</p>
          <h1 className="mt-1 text-balance text-3xl font-black leading-tight sm:text-4xl">{intro.title}</h1>
          <p className="mt-3 max-w-2xl text-sm font-bold leading-relaxed text-cream/75 sm:text-base">{intro.tagline}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-extrabold">
            <span className="rounded-full bg-white/10 px-3 py-1 text-cream/80">{intro.estimatedMinutes} min read</span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-cream/80">{intro.concepts.length} big ideas</span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-cream/80">{intro.terms.length} words to know</span>
          </div>
        </section>

        <section className="mt-6" aria-label="Animated demonstration">
          <AnimationFigure animation={intro.animation} />
        </section>

        {intro.check ? (
          <div className="mt-6">
            <IntroQuickCheck check={intro.check} teacherMode={teacherMode} />
          </div>
        ) : null}

        <section className="mt-7" aria-labelledby="narration-heading">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 id="narration-heading" className="text-2xl font-black">
              Let&apos;s understand it like a teacher
            </h2>
            <div className="flex shrink-0 items-center gap-2">
              <span className="rounded-full border-2 border-ink/10 bg-white px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide text-ink/60 dark:border-white/10 dark:bg-ink-soft dark:text-cream/60">
                {narrationLanguage === "hinglish" ? "Hinglish" : "English"}
              </span>
              {reading ? (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-volt/30 px-2.5 py-1 text-xs font-extrabold text-ink dark:bg-volt/20 dark:text-volt">
                  <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-volt-deep" /> Reading aloud
                </span>
              ) : null}
            </div>
          </div>
          <div className="space-y-4 rounded-3xl border-2 border-ink/10 bg-white p-5 text-base font-semibold leading-relaxed dark:border-white/10 dark:bg-ink-soft sm:p-6 sm:text-lg">
            {(narrationLanguage === "hinglish" ? (intro.narrationHi ?? intro.narration) : intro.narration).map(
              (paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ),
            )}
          </div>
        </section>

        <section className="mt-8" aria-labelledby="concepts-heading">
          <div className="mb-4 flex items-end justify-between gap-3">
            <h2 id="concepts-heading" className="text-2xl font-black">
              The big ideas, explained simply
            </h2>
            <span className="text-xs font-extrabold uppercase tracking-wide text-ink/45 dark:text-cream/45">
              Tell + show
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {intro.concepts.map((concept, index) => (
              <article
                key={concept.id}
                className="flex flex-col rounded-3xl border-2 border-ink/10 bg-white p-5 dark:border-white/10 dark:bg-ink-soft"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border-2 border-ink/15 bg-volt/30 text-sm font-black text-ink dark:border-white/15">
                    {index + 1}
                  </span>
                  <h3 className="text-lg font-black leading-snug">{concept.title}</h3>
                </div>
                <p className="mt-3 text-sm font-semibold leading-relaxed sm:text-base">{concept.body}</p>
                {concept.formula ? (
                  <p className="mt-3 rounded-xl bg-volt/20 px-3 py-2 text-center text-lg font-black tracking-tight">
                    {concept.formula}
                  </p>
                ) : null}
                {concept.unit ? (
                  <p className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-sky/15 px-3 py-1 text-xs font-extrabold text-ink dark:text-cream">
                    Unit: {concept.unit}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        </section>

        <section className="mt-8" aria-labelledby="terms-heading">
          <h2 id="terms-heading" className="mb-4 text-2xl font-black">
            Words to know
          </h2>
          <dl className="divide-y divide-ink/10 overflow-hidden rounded-3xl border-2 border-ink/10 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-ink-soft">
            {intro.terms.map((term) => (
              <div key={term.term} className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-baseline sm:gap-4">
                <dt className="flex shrink-0 items-center gap-2 font-black sm:w-52">
                  {term.term}
                  {term.unit ? (
                    <span className="rounded-full bg-volt/25 px-2 py-0.5 text-[11px] font-extrabold text-ink dark:bg-volt/15 dark:text-volt">
                      {term.unit}
                    </span>
                  ) : null}
                </dt>
                <dd className="text-sm font-semibold leading-relaxed text-ink/75 dark:text-cream/75 sm:text-base">{term.meaning}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-8 rounded-3xl border-2 border-volt/70 bg-volt/10 p-5 sm:p-6" aria-label="Next step">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <Volt mood="happy" className="h-20 w-20 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-ink/60 dark:text-cream/60">
                <SparkleIcon className="h-4 w-4" /> You know the basics now
              </p>
              <h2 className="mt-1 text-xl font-black leading-tight sm:text-2xl">Ready for Lesson 1?</h2>
              <p className="mt-1 text-sm font-bold text-ink/65 dark:text-cream/65">
                Now we&apos;ll use these ideas step by step, with animations, examples and Exam Corner.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            {firstLesson ? (
              <ButtonLink to={`/lesson/${firstLesson.id}`} size="lg" className="flex-1">
                <PlayIcon className="h-5 w-5" /> Start Lesson 1: {firstLesson.title}
              </ButtonLink>
            ) : null}
            <ButtonLink to={chapterLink} variant="secondary" size="lg">
              Back to chapter <ArrowRightIcon className="h-5 w-5" />
            </ButtonLink>
          </div>
        </section>

        <section className="mt-6 rounded-3xl border-2 border-ink/10 bg-white p-5 dark:border-white/10 dark:bg-ink-soft">
          <h2 className="text-sm font-black uppercase tracking-wide text-ink/60 dark:text-cream/60">Sources & attribution</h2>
          <ul className="mt-2 space-y-1.5">
            {intro.sources.map((source) => (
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
            {intro.board.toUpperCase()} Class {intro.class} {intro.subject} · {intro.chapter.replace(/-/g, " ")} · Review: {intro.review.status}
          </p>
        </section>
      </main>
    </div>
  );
}
