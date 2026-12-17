import type { QuickCheck } from "@volt/schema";
import { useState } from "react";
import { Button } from "@/components/Button";
import { CheckIcon, CloseIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { playCorrect, playTap, playWrong } from "@/lib/sound";

const LETTERS = ["A", "B", "C", "D"];

/** Lightweight tap-to-answer check for the chapter introduction page. */
export function IntroQuickCheck({ check, teacherMode = false }: { check: QuickCheck; teacherMode?: boolean }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [hintVisible, setHintVisible] = useState(false);
  const [status, setStatus] = useState<"answering" | "wrong" | "correct">("answering");
  const [wrongOption, setWrongOption] = useState<QuickCheck["options"][number] | null>(null);

  const selectedOption = check.options.find((option) => option.id === selected) ?? null;

  const answer = () => {
    if (!selected || status !== "answering") return;
    const option = check.options.find((item) => item.id === selected);
    if (!option) return;
    if (option.correct) {
      setStatus("correct");
      playCorrect();
    } else {
      setWrongOption(option);
      setStatus("wrong");
      playWrong();
    }
  };

  const tryAgain = () => {
    setStatus("answering");
    setSelected(null);
    setWrongOption(null);
    playTap();
  };

  return (
    <section
      aria-label="Quick check"
      className="rounded-3xl border-2 border-ink/15 bg-white p-4 shadow-sm dark:border-white/15 dark:bg-ink-soft sm:p-5"
    >
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-volt px-2.5 py-0.5 text-xs font-black uppercase tracking-wide text-ink">
          Quick check
        </span>
        <span className="text-xs font-extrabold text-ink/50 dark:text-cream/50">
          {teacherMode ? "Answer hidden" : "Tap your answer"}
        </span>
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

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {status === "answering" ? (
              <>
                {check.hint ? (
                  <Button variant="secondary" onClick={() => setHintVisible(true)} disabled={hintVisible}>
                    <span aria-hidden="true">💡</span> {hintVisible ? "Hint shown" : "Hint"}
                  </Button>
                ) : null}
                <Button onClick={answer} disabled={!selected}>
                  Check
                </Button>
              </>
            ) : status === "wrong" ? (
              <>
                <p className="min-w-0 flex-1 rounded-2xl border-2 border-coral/45 bg-coral/10 px-3.5 py-2.5 text-sm font-semibold">
                  <span className="font-black">Not quite. </span>
                  {wrongOption?.explanation}
                </p>
                <Button variant="secondary" onClick={tryAgain}>
                  Try again
                </Button>
              </>
            ) : (
              <p className="min-w-0 flex-1 rounded-2xl border-2 border-mint/50 bg-mint/15 px-3.5 py-2.5 text-sm font-semibold">
                <span className="font-black">Correct! </span>
                {selectedOption?.explanation}
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
