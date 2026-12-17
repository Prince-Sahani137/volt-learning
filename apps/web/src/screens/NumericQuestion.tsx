import type { CommonSlip, Tolerance } from "@volt/schema";
import { withinTolerance } from "@volt/schema";
import { useState } from "react";
import { ActionBar, FeedbackPanel, HintButton } from "@/components/ActionBar";
import { Button } from "@/components/Button";
import { SolutionReveal } from "@/components/SolutionReveal";
import { isCloseToSlip, parseNumericInput } from "@/lib/numeric";
import { playCorrect, playTap, playWrong } from "@/lib/sound";
import { cn } from "@/lib/cn";
import type { Reward } from "@/lib/store";
import type { ScreenActions } from "./types";

export function NumericQuestion({
  prompt,
  unit,
  answer,
  tolerance,
  hints,
  commonSlips,
  explanation,
  onSolved,
  onNext,
  setMood,
  teacherMode = false,
}: {
  prompt: string;
  unit?: string;
  answer: number;
  tolerance: Tolerance;
  hints?: string[];
  commonSlips?: CommonSlip[];
  explanation?: string;
} & ScreenActions) {
  const [value, setValue] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [revealedHints, setRevealedHints] = useState(0);
  const [status, setStatus] = useState<"answering" | "wrong" | "correct">("answering");
  const [inputError, setInputError] = useState<string | null>(null);
  const [slipMessage, setSlipMessage] = useState<string | null>(null);
  const [reward, setReward] = useState<Reward | null>(null);

  const hintList = hints ?? [];

  const check = () => {
    if (status !== "answering") return;
    const parsed = parseNumericInput(value);
    if (parsed === null) {
      setInputError("That doesn't look like a number. Try something like 0.6, 200 or 2.7e6.");
      return;
    }
    setInputError(null);
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (withinTolerance(answer, parsed, tolerance)) {
      const firstTry = nextAttempts === 1 && hintsUsed === 0;
      setReward(onSolved({ firstTry, attempts: nextAttempts, hintsUsed }));
      setStatus("correct");
      setMood("happy");
      playCorrect();
    } else {
      const slip = commonSlips?.find((item) => isCloseToSlip(parsed, item.value));
      setSlipMessage(slip?.explanation ?? null);
      setStatus("wrong");
      setMood("oops");
      playWrong();
    }
  };

  const tryAgain = () => {
    setStatus("answering");
    setSlipMessage(null);
    setMood("idle");
  };

  const showHint = () => {
    if (revealedHints >= hintList.length) return;
    setRevealedHints((count) => count + 1);
    setHintsUsed((count) => count + 1);
    playTap();
  };

  return (
    <>
      <h1 className="mb-5 text-balance text-2xl font-black leading-tight sm:text-3xl">{prompt}</h1>

      {revealedHints > 0 ? (
        <div className="anim-slide-up mb-4 space-y-2">
          {hintList.slice(0, revealedHints).map((hint, index) => (
            <div
              key={index}
              className="flex items-start gap-3 rounded-2xl border-2 border-volt-deep/40 bg-volt/20 px-4 py-3 text-sm font-bold sm:text-base"
            >
              <span aria-hidden="true">💡</span>
              <p>
                <span className="mr-1.5 opacity-60">Hint {index + 1}.</span>
                {hint}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          check();
        }}
      >
        <label htmlFor="numeric-answer" className="mb-2 block text-sm font-extrabold uppercase tracking-wide text-ink/55 dark:text-cream/55">
          Your answer
        </label>
        <div className="relative">
          <input
            id="numeric-answer"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="Type your answer"
            disabled={status !== "answering"}
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setInputError(null);
            }}
            className={cn(
              "w-full rounded-2xl border-2 bg-white px-4 py-4 text-xl font-extrabold outline-none transition placeholder:font-bold placeholder:text-ink/30 focus:border-volt-deep focus:ring-4 focus:ring-volt/40 disabled:opacity-70 dark:bg-ink-soft dark:placeholder:text-cream/30",
              inputError || status === "wrong" ? "border-coral" : "border-ink/15 dark:border-white/15",
              unit ? "pr-24" : "",
            )}
            aria-invalid={Boolean(inputError) || status === "wrong"}
            aria-describedby={inputError ? "numeric-answer-error" : undefined}
          />
          {unit ? (
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-cloud px-3 py-1 text-sm font-extrabold text-ink dark:bg-white/10 dark:text-cream">
              {unit}
            </span>
          ) : null}
        </div>
        {inputError ? (
          <p id="numeric-answer-error" className="mt-2 text-sm font-bold text-coral">
            {inputError}
          </p>
        ) : (
          <p className="mt-2 text-xs font-bold text-ink/45 dark:text-cream/45">
            You can type decimals, e-notation (2.7e6) or forms like 3.2 × 10^-17.
          </p>
        )}
      </form>

      {status === "correct" && !teacherMode ? (
        <SolutionReveal answer={`${answer}${unit ? ` ${unit}` : ""}`} explanation={explanation} />
      ) : null}

      <ActionBar>
        {status === "answering" ? (
          <div className="flex items-center gap-3">
            {hintList.length > 0 ? (
              <HintButton
                onClick={showHint}
                disabled={revealedHints >= hintList.length}
                label={revealedHints > 0 ? `Hint ${revealedHints}/${hintList.length}` : "Hint"}
                className="flex-1 sm:flex-none"
              />
            ) : null}
            <Button onClick={check} disabled={value.trim().length === 0} className="flex-1 sm:ml-auto sm:flex-none">
              Check
            </Button>
          </div>
        ) : status === "wrong" ? (
          <FeedbackPanel
            tone="wrong"
            title="Not quite"
            message={
              slipMessage ??
              "That's not the answer yet. Check the units, the powers of ten, and whether the quantity is squared."
            }
            actionLabel="Try again"
            onAction={tryAgain}
            hideMessage={teacherMode}
          />
        ) : (
          <FeedbackPanel
            tone="correct"
            title="Correct!"
            message={teacherMode ? (explanation ?? "Well solved.") : undefined}
            actionLabel="Continue"
            onAction={onNext}
            xp={reward?.xpGained}
            hideMessage={teacherMode}
          />
        )}
      </ActionBar>
    </>
  );
}
