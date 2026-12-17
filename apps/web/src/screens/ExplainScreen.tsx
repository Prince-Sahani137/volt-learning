import type { ExplainScreen as ExplainScreenType, QuickCheck as QuickCheckType } from "@volt/schema";
import { useCallback, useEffect, useState } from "react";
import { ActionBar, FeedbackPanel, HintButton } from "@/components/ActionBar";
import { Button } from "@/components/Button";
import { ArrowRightIcon, CheckIcon, CloseIcon } from "@/components/icons";
import { AnimationFigure } from "@/components/animations/AnimationFigure";
import { SolutionReveal } from "@/components/SolutionReveal";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { cn } from "@/lib/cn";
import { playCorrect, playTap, playWrong } from "@/lib/sound";
import type { Reward } from "@/lib/store";
import type { ScreenActions } from "./types";

const LETTERS = ["A", "B", "C", "D"];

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
  const deepDive = screen.deepDive ?? [];
  const allParagraphs = [...paragraphs, ...deepDive];
  const check = screen.check;

  const [selected, setSelected] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);
  const [status, setStatus] = useState<"answering" | "wrong" | "correct">("answering");
  const [wrongOption, setWrongOption] = useState<QuickCheckType["options"][number] | null>(null);
  const [reward, setReward] = useState<Reward | null>(null);

  // Teacher mode steps through one paragraph at a time; students see the short body at once.
  const [revealed, setRevealed] = useState(() => (teacherMode ? 1 : allParagraphs.length));

  useEffect(() => {
    setSelected(null);
    setAttempts(0);
    setHintsUsed(0);
    setHintVisible(false);
    setStatus("answering");
    setWrongOption(null);
    setReward(null);
    setRevealed(teacherMode ? 1 : allParagraphs.length);
  }, [screen.id, teacherMode, allParagraphs.length]);

  const allRevealed = revealed >= allParagraphs.length;
  const solved = !check || status === "correct";
  const selectedOption = check?.options.find((option) => option.id === selected) ?? null;
  const visibleParagraphs = teacherMode ? allParagraphs.slice(0, revealed) : paragraphs;

  const finishScreen = () => {
    onSolved({ firstTry: true, attempts: 1, hintsUsed: 0 });
    setMood("idle");
    playTap();
    onNext();
  };

  const handleContinue = () => {
    if (!check) {
      finishScreen();
      return;
    }
    setMood("idle");
    playTap();
    onNext();
  };

  const revealNext = () => {
    setRevealed((count) => Math.min(count + 1, allParagraphs.length));
    playTap();
  };

  const checkAnswer = () => {
    if (!check || !selected || status !== "answering") return;
    const option = check.options.find((item) => item.id === selected);
    if (!option) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (option.correct) {
      const result = onSolved({
        firstTry: nextAttempts === 1 && hintsUsed === 0,
        attempts: nextAttempts,
        hintsUsed,
      });
      setReward(result);
      setStatus("correct");
      setMood("happy");
      playCorrect();
    } else {
      setWrongOption(option);
      setStatus("wrong");
      setMood("oops");
      playWrong();
    }
  };

  const tryAgain = () => {
    setStatus("answering");
    setSelected(null);
    setWrongOption(null);
    setMood("idle");
  };

  const showHint = () => {
    if (!check?.hint || hintVisible) return;
    setHintVisible(true);
    setHintsUsed((count) => count + 1);
    playTap();
  };

  const showExtras = (teacherMode ? allRevealed : solved) && Boolean(
    screen.formula || screen.keyPoints || screen.analogy || screen.workedExample || deepDive.length || screen.widget,
  );

  return (
    <>
      {screen.title ? (
        <h1 className="mb-3 text-balance text-2xl font-black leading-tight sm:text-3xl">{screen.title}</h1>
      ) : null}

      {screen.animation ? <AnimationFigure animation={screen.animation} /> : null}

      <div className="space-y-4 text-base font-semibold leading-relaxed sm:text-lg">
        {visibleParagraphs.map((paragraph, index) => (
          <p
            key={index}
            className={cn(
              teacherMode ? "anim-slide-up" : undefined,
              index >= paragraphs.length && "text-sm text-ink/75 dark:text-cream/75 sm:text-base",
            )}
          >
            {paragraph}
          </p>
        ))}
      </div>

      {check && (teacherMode ? revealed >= paragraphs.length : true) ? (
        <section
          aria-label="Quick check"
          className="anim-slide-up mt-6 rounded-3xl border-2 border-ink/15 bg-white p-4 shadow-sm dark:border-white/15 dark:bg-ink-soft sm:p-5"
        >
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-volt px-2.5 py-0.5 text-xs font-black uppercase tracking-wide text-ink">
              Quick check
            </span>
            <span className="text-xs font-extrabold text-ink/50 dark:text-cream/50">Tap your answer</span>
          </div>
          <p className="mt-3 text-lg font-black leading-snug sm:text-xl">{check.prompt}</p>

          {teacherMode ? (
            <div className="mt-3 grid gap-2">
              {check.options.map((option, index) => (
                <div
                  key={option.id}
                  className="flex items-start gap-3 rounded-2xl border-2 border-ink/10 px-3.5 py-2.5 text-sm font-bold sm:text-base dark:border-white/10"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-ink/20 text-xs font-extrabold dark:border-white/20">
                    {LETTERS[index] ?? index + 1}
                  </span>
                  <span>{option.text}</span>
                </div>
              ))}
              <details className="mt-1">
                <summary className="cursor-pointer text-sm font-extrabold underline decoration-ink/30 underline-offset-2 dark:decoration-cream/30">
                  Reveal answer
                </summary>
                <div className="mt-2 space-y-1.5 text-sm font-semibold">
                  {check.options
                    .filter((option) => option.correct)
                    .map((option) => (
                      <p key={option.id}>
                        <span className="font-black">Answer: {option.text}.</span> {option.explanation}
                      </p>
                    ))}
                </div>
              </details>
            </div>
          ) : (
            <>
              {check.hint && hintVisible ? (
                <div className="anim-slide-up mt-3 flex items-start gap-2.5 rounded-2xl border-2 border-volt-deep/40 bg-volt/20 px-3.5 py-2.5 text-sm font-bold">
                  <span aria-hidden="true">💡</span>
                  <p>{check.hint}</p>
                </div>
              ) : null}

              <div className="mt-3 grid gap-2.5" role="radiogroup" aria-label="Quick check options">
                {check.options.map((option, index) => {
                  const isSelected = selected === option.id;
                  const showCorrect = status === "correct" && option.correct;
                  const showWrong = status === "wrong" && wrongOption?.id === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={status !== "answering"}
                      onClick={() => {
                        if (status !== "answering") return;
                        setSelected(option.id);
                        playTap();
                      }}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-2xl border-2 bg-white px-3.5 py-3 text-left text-base font-bold leading-snug transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 disabled:cursor-default dark:bg-ink-soft",
                        isSelected && status === "answering"
                          ? "border-ink bg-volt/25 shadow-[0_3px_0_0_#0e1b2c] dark:border-cream dark:shadow-[0_3px_0_0_rgba(255,255,255,0.25)]"
                          : "border-ink/12 hover:border-ink/35 dark:border-white/12 dark:hover:border-white/35",
                        showCorrect && "border-mint bg-mint/15",
                        showWrong && "border-coral bg-coral/10",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-ink/20 text-xs font-extrabold dark:border-white/20",
                          isSelected && status === "answering" && "border-ink bg-ink text-cream dark:border-cream dark:bg-cream dark:text-ink",
                          showCorrect && "border-mint bg-mint text-ink",
                          showWrong && "border-coral bg-coral text-ink",
                        )}
                      >
                        {showCorrect ? (
                          <CheckIcon className="h-4 w-4" />
                        ) : showWrong ? (
                          <CloseIcon className="h-4 w-4" />
                        ) : (
                          (LETTERS[index] ?? index + 1)
                        )}
                      </span>
                      <span className="min-w-0 flex-1">{option.text}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </section>
      ) : null}

      {!teacherMode && check && status === "correct" && selectedOption ? (
        <SolutionReveal answer={selectedOption.text} explanation={selectedOption.explanation} />
      ) : null}

      {showExtras ? (
        <div className="anim-fade mt-6 space-y-4">
          {screen.keyPoints ? (
            <section aria-label="Big idea" className="rounded-2xl border-2 border-volt/70 bg-volt/10 p-4">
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

          {screen.formula ? (
            <section
              aria-label="Formula explained"
              className="rounded-2xl border-2 border-ink/15 bg-white p-4 shadow-sm dark:border-white/15 dark:bg-ink-soft"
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

          {screen.widget ? (
            <div className="rounded-3xl border-2 border-ink/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-ink-soft sm:p-5">
              <WidgetRenderer widget={screen.widget} onChange={handleWidgetChange} />
            </div>
          ) : null}

          {screen.analogy || screen.workedExample || (!teacherMode && deepDive.length > 0) ? (
            <details className="group rounded-2xl border-2 border-ink/12 bg-white dark:border-white/12 dark:bg-ink-soft">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-black sm:text-base">
                <span>Go deeper: analogy, worked example &amp; extra notes</span>
                <span aria-hidden="true" className="text-ink/45 transition group-open:rotate-90 dark:text-cream/45">
                  <ArrowRightIcon className="h-4 w-4" />
                </span>
              </summary>
              <div className="space-y-4 border-t border-ink/10 px-4 py-4 dark:border-white/10">
                {screen.analogy ? (
                  <section aria-label="Everyday analogy" className="rounded-2xl border-2 border-mint/45 bg-mint/10 p-4">
                    <p className="text-xs font-black uppercase tracking-wide text-ink/60 dark:text-cream/60">
                      Think of it like this
                    </p>
                    <p className="mt-2 text-sm font-semibold leading-relaxed sm:text-base">{screen.analogy}</p>
                  </section>
                ) : null}

                {screen.workedExample ? (
                  <section aria-label="Worked example" className="rounded-2xl border-2 border-sky/35 bg-sky/10 p-4">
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

                {!teacherMode && deepDive.length > 0 ? (
                  <section
                    aria-label="Extra explanation"
                    className="space-y-3 text-sm font-semibold leading-relaxed text-ink/80 dark:text-cream/80 sm:text-base"
                  >
                    {deepDive.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </section>
                ) : null}
              </div>
            </details>
          ) : null}
        </div>
      ) : null}

      <ActionBar>
        {teacherMode ? (
          !allRevealed ? (
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-extrabold text-ink/55 dark:text-cream/55">
                Step {revealed} of {allParagraphs.length}
              </span>
              <Button onClick={revealNext} className="flex-1 sm:flex-none">
                Show next line <ArrowRightIcon className="h-5 w-5" />
              </Button>
            </div>
          ) : (
            <div className="flex justify-end">
              <Button onClick={finishScreen} className="flex-1 sm:flex-none">
                {screen.cta ?? "Continue"} <ArrowRightIcon className="h-5 w-5" />
              </Button>
            </div>
          )
        ) : !check ? (
          <div className="flex justify-end">
            <Button onClick={handleContinue} className="flex-1 sm:flex-none">
              {screen.cta ?? "Continue"} <ArrowRightIcon className="h-5 w-5" />
            </Button>
          </div>
        ) : status === "answering" ? (
          <div className="flex items-center gap-3">
            {check.hint ? (
              <HintButton
                onClick={showHint}
                disabled={hintVisible}
                label={hintVisible ? "Hint shown" : "Hint"}
                className="flex-1 sm:flex-none"
              />
            ) : null}
            <Button onClick={checkAnswer} disabled={!selected} className="flex-1 sm:ml-auto sm:flex-none">
              Check
            </Button>
          </div>
        ) : status === "wrong" ? (
          <FeedbackPanel
            tone="wrong"
            title="Not quite"
            message={wrongOption?.explanation}
            actionLabel="Try again"
            onAction={tryAgain}
          />
        ) : (
          <FeedbackPanel
            tone="correct"
            title="Correct!"
            actionLabel="Continue"
            onAction={handleContinue}
            xp={reward?.xpGained}
          />
        )}
      </ActionBar>
    </>
  );
}
