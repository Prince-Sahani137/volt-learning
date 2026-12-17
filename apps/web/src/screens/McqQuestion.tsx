import type { PredictOption } from "@volt/schema";
import { useState } from "react";
import { ActionBar, FeedbackPanel, HintButton } from "@/components/ActionBar";
import { Button } from "@/components/Button";
import { SolutionReveal } from "@/components/SolutionReveal";
import { playCorrect, playTap, playWrong } from "@/lib/sound";
import { cn } from "@/lib/cn";
import type { Reward } from "@/lib/store";
import type { ScreenActions } from "./types";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export function McqQuestion({
  prompt,
  options,
  hint,
  onSolved,
  onNext,
  setMood,
  teacherMode = false,
}: {
  prompt: string;
  options: PredictOption[];
  hint?: string;
} & ScreenActions) {
  const [selected, setSelected] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);
  const [status, setStatus] = useState<"answering" | "wrong" | "correct">("answering");
  const [wrongOption, setWrongOption] = useState<PredictOption | null>(null);
  const [reward, setReward] = useState<Reward | null>(null);

  const selectedOption = options.find((option) => option.id === selected) ?? null;

  const check = () => {
    if (!selected || status !== "answering") return;
    const option = options.find((item) => item.id === selected);
    if (!option) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (option.correct) {
      const firstTry = nextAttempts === 1 && hintsUsed === 0;
      setReward(onSolved({ firstTry, attempts: nextAttempts, hintsUsed }));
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
    if (!hint || hintVisible) return;
    setHintVisible(true);
    setHintsUsed((count) => count + 1);
    playTap();
  };

  return (
    <>
      <h1 className="mb-5 text-balance text-2xl font-black leading-tight sm:text-3xl">{prompt}</h1>

      {hint && hintVisible ? (
        <div className="anim-slide-up mb-4 flex items-start gap-3 rounded-2xl border-2 border-volt-deep/40 bg-volt/20 px-4 py-3 text-sm font-bold sm:text-base">
          <span aria-hidden="true">💡</span>
          <p>{hint}</p>
        </div>
      ) : null}

      <div className="grid gap-3" role="radiogroup" aria-label="Answer options">
        {options.map((option, index) => {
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
                "flex w-full items-start gap-3 rounded-2xl border-2 bg-white px-4 py-3.5 text-left text-base font-bold leading-snug transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 disabled:cursor-default dark:bg-ink-soft sm:text-lg",
                isSelected && status === "answering"
                  ? "border-ink bg-volt/25 shadow-[0_3px_0_0_#0e1b2c] dark:border-cream dark:shadow-[0_3px_0_0_rgba(255,255,255,0.25)]"
                  : "border-ink/12 hover:border-ink/35 dark:border-white/12 dark:hover:border-white/35",
                showCorrect && "border-mint bg-mint/15",
                showWrong && "border-coral bg-coral/10",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink/20 text-sm font-extrabold dark:border-white/20",
                  isSelected && status === "answering" && "border-ink bg-ink text-cream dark:border-cream dark:bg-cream dark:text-ink",
                  showCorrect && "border-mint bg-mint text-ink",
                  showWrong && "border-coral bg-coral text-ink",
                )}
              >
                {LETTERS[index] ?? index + 1}
              </span>
              <span className="min-w-0 flex-1">{option.text}</span>
              {showCorrect ? <span aria-hidden="true">✅</span> : null}
              {showWrong ? <span aria-hidden="true">❌</span> : null}
            </button>
          );
        })}
      </div>

      {status === "correct" && !teacherMode ? (
        <SolutionReveal answer={selectedOption?.text} explanation={selectedOption?.explanation} />
      ) : null}

      <ActionBar>
        {status === "answering" ? (
          <div className="flex items-center gap-3">
            {hint ? (
              <HintButton
                onClick={showHint}
                disabled={hintVisible}
                label={hintVisible ? "Hint shown" : "Hint"}
                className="flex-1 sm:flex-none"
              />
            ) : null}
            <Button onClick={check} disabled={!selected} className="flex-1 sm:ml-auto sm:flex-none">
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
            hideMessage={teacherMode}
          />
        ) : (
          <FeedbackPanel
            tone="correct"
            title="Correct!"
            message={teacherMode ? selectedOption?.explanation : undefined}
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
