import type { ExplainScreen as ExplainScreenType } from "@volt/schema";
import { useCallback, useEffect, useState } from "react";
import { ActionBar } from "@/components/ActionBar";
import { Button } from "@/components/Button";
import { ArrowRightIcon } from "@/components/icons";
import { AnimationFigure } from "@/components/animations/AnimationFigure";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { playTap } from "@/lib/sound";
import type { ScreenActions } from "./types";

export function ExplainScreen({
  screen,
  onSolved,
  onNext,
  setMood,
  teacherMode = false,
}: { screen: ExplainScreenType } & ScreenActions) {
  const handleWidgetChange = useCallback(() => {}, []);

  const paragraphs = screen.body
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

  const [revealed, setRevealed] = useState(() => (teacherMode ? 1 : paragraphs.length));

  // Teacher mode steps through one paragraph at a time; students see it all.
  useEffect(() => {
    setRevealed(teacherMode ? 1 : paragraphs.length);
  }, [screen.id, teacherMode, paragraphs.length]);

  const allRevealed = revealed >= paragraphs.length;

  const handleContinue = () => {
    onSolved({ firstTry: true, attempts: 1, hintsUsed: 0 });
    setMood("idle");
    playTap();
    onNext();
  };

  const revealNext = () => {
    setRevealed((count) => Math.min(count + 1, paragraphs.length));
    playTap();
  };

  return (
    <>
      {screen.title ? (
        <h1 className="mb-3 text-balance text-2xl font-black leading-tight sm:text-3xl">{screen.title}</h1>
      ) : null}

      {screen.animation ? <AnimationFigure animation={screen.animation} /> : null}

      <div className="space-y-4 text-base font-semibold leading-relaxed sm:text-lg">
        {paragraphs.slice(0, revealed).map((paragraph, index) => (
          <p key={index} className={teacherMode ? "anim-slide-up" : undefined}>
            {paragraph}
          </p>
        ))}
      </div>

      {screen.analogy && allRevealed ? (
        <section
          aria-label="Everyday analogy"
          className="mt-5 rounded-2xl border-2 border-mint/45 bg-mint/10 p-4"
        >
          <p className="text-xs font-black uppercase tracking-wide text-ink/60 dark:text-cream/60">
            Think of it like this
          </p>
          <p className="mt-2 text-sm font-semibold leading-relaxed sm:text-base">{screen.analogy}</p>
        </section>
      ) : null}

      {screen.formula && allRevealed ? (
        <section
          aria-label="Formula explained"
          className="mt-4 rounded-2xl border-2 border-ink/15 bg-white p-4 shadow-sm dark:border-white/15 dark:bg-ink-soft"
        >
          <p className="text-xs font-black uppercase tracking-wide text-ink/60 dark:text-cream/60">
            Formula, in plain words
          </p>
          <p className="mt-2 rounded-xl bg-volt/20 px-3 py-2 text-center text-xl font-black tracking-tight sm:text-2xl">
            {screen.formula.expression}
          </p>
          <p className="mt-3 text-sm font-semibold leading-relaxed sm:text-base">{screen.formula.plain}</p>
          {screen.formula.why ? (
            <p className="mt-2 text-sm font-semibold leading-relaxed text-ink/75 dark:text-cream/75 sm:text-base">
              {screen.formula.why}
            </p>
          ) : null}
          <dl className="mt-3 space-y-1.5 text-sm sm:text-base">
            {screen.formula.symbols.map((item) => (
              <div key={item.symbol} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <dt className="rounded-lg bg-ink px-2 py-0.5 font-black text-volt dark:bg-volt dark:text-ink">
                  {item.symbol}
                </dt>
                <dd className="font-semibold">
                  {item.meaning}
                  {item.unit ? (
                    <span className="text-ink/55 dark:text-cream/55"> · {item.unit}</span>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {screen.keyPoints && allRevealed ? (
        <section
          aria-label="Key points"
          className="mt-5 rounded-2xl border-2 border-volt/70 bg-volt/10 p-4"
        >
          <p className="text-xs font-black uppercase tracking-wide text-ink/60 dark:text-cream/60">Remember this</p>
          <ul className="mt-2 space-y-1.5 text-sm font-semibold leading-relaxed sm:text-base">
            {screen.keyPoints.map((point, index) => (
              <li key={index} className="flex gap-2">
                <span aria-hidden="true" className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-ink dark:bg-volt" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {screen.workedExample && allRevealed ? (
        <section
          aria-label="Worked example"
          className="mt-4 rounded-2xl border-2 border-sky/35 bg-sky/10 p-4"
        >
          <p className="text-xs font-black uppercase tracking-wide text-ink/60 dark:text-cream/60">
            {screen.workedExample.title ?? "Worked example"}
          </p>
          <p className="mt-2 text-sm font-bold leading-relaxed sm:text-base">{screen.workedExample.problem}</p>
          <ol className="mt-3 space-y-1.5 text-sm font-semibold leading-relaxed sm:text-base">
            {screen.workedExample.steps.map((step, index) => (
              <li key={index} className="flex gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-black text-volt dark:bg-volt dark:text-ink">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-sm font-black sm:text-base dark:bg-ink/50">
            Answer: {screen.workedExample.answer}
          </p>
        </section>
      ) : null}

      {screen.widget && allRevealed ? (
        <div className="mt-6 rounded-3xl border-2 border-ink/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-ink-soft sm:p-5">
          <WidgetRenderer widget={screen.widget} onChange={handleWidgetChange} />
        </div>
      ) : null}

      <ActionBar>
        {teacherMode && !allRevealed ? (
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-extrabold text-ink/55 dark:text-cream/55">
              Step {revealed} of {paragraphs.length}
            </span>
            <Button onClick={revealNext} className="flex-1 sm:flex-none">
              Show next line <ArrowRightIcon className="h-5 w-5" />
            </Button>
          </div>
        ) : (
          <div className="flex justify-end">
            <Button onClick={handleContinue} className="flex-1 sm:flex-none">
              {screen.cta ?? "Continue"} <ArrowRightIcon className="h-5 w-5" />
            </Button>
          </div>
        )}
      </ActionBar>
    </>
  );
}
