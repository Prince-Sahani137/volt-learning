import type { OrderScreen as OrderScreenType } from "@volt/schema";
import { useState } from "react";
import { ActionBar, FeedbackPanel, HintButton } from "@/components/ActionBar";
import { Button } from "@/components/Button";
import { SolutionReveal } from "@/components/SolutionReveal";
import { cn } from "@/lib/cn";
import { playCorrect, playTap, playWrong } from "@/lib/sound";
import type { Reward } from "@/lib/store";
import type { ScreenActions } from "./types";

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) % 100003;
  }
  return hash;
}

/** Deterministic scramble so the starting order is never already the answer. */
function scramble(items: Array<{ id: string; text: string }>, correctOrder: string[]) {
  const copy = [...items];
  copy.sort((a, b) => hashString(a.id) - hashString(b.id) || a.id.localeCompare(b.id));
  const isCorrect = copy.every((item, index) => item.id === correctOrder[index]);
  if (isCorrect) {
    const first = copy.shift();
    if (first) copy.push(first);
  }
  return copy;
}

export function OrderScreen({
  screen,
  onSolved,
  onNext,
  setMood,
  teacherMode = false,
}: { screen: OrderScreenType } & ScreenActions) {
  const [poolOrder] = useState(() => scramble(screen.items, screen.correctOrder));
  const [selected, setSelected] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);
  const [status, setStatus] = useState<"answering" | "wrong" | "correct">("answering");
  const [reward, setReward] = useState<Reward | null>(null);

  const itemById = new Map(screen.items.map((item) => [item.id, item]));
  const remaining = poolOrder.filter((item) => !selected.includes(item.id));
  const completeSelection = selected.length === screen.items.length;

  const addItem = (id: string) => {
    if (status !== "answering" || selected.includes(id)) return;
    setSelected((current) => [...current, id]);
    playTap();
  };

  const removeItem = (id: string) => {
    if (status !== "answering") return;
    setSelected((current) => current.filter((itemId) => itemId !== id));
    playTap();
  };

  const check = () => {
    if (!completeSelection || status !== "answering") return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    const isCorrect = selected.every((id, index) => id === screen.correctOrder[index]);
    if (isCorrect) {
      const firstTry = nextAttempts === 1 && hintsUsed === 0;
      setReward(onSolved({ firstTry, attempts: nextAttempts, hintsUsed }));
      setStatus("correct");
      setMood("happy");
      playCorrect();
    } else {
      setStatus("wrong");
      setMood("oops");
      playWrong();
    }
  };

  const tryAgain = () => {
    setStatus("answering");
    setSelected([]);
    setMood("idle");
  };

  const showHint = () => {
    if (!screen.hint || hintVisible) return;
    setHintVisible(true);
    setHintsUsed((count) => count + 1);
    playTap();
  };

  return (
    <>
      <h1 className="mb-5 text-balance text-2xl font-black leading-tight sm:text-3xl">{screen.prompt}</h1>

      {screen.hint && hintVisible ? (
        <div className="anim-slide-up mb-4 flex items-start gap-3 rounded-2xl border-2 border-volt-deep/40 bg-volt/20 px-4 py-3 text-sm font-bold sm:text-base">
          <span aria-hidden="true">💡</span>
          <p>{screen.hint}</p>
        </div>
      ) : null}

      <section className="mb-5 rounded-3xl border-2 border-dashed border-ink/20 bg-white p-4 dark:border-white/15 dark:bg-ink-soft">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-ink/55 dark:text-cream/55">Your order</h2>
          {selected.length > 0 && status === "answering" ? (
            <button
              type="button"
              onClick={() => setSelected([])}
              className="text-sm font-extrabold text-ink/55 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:text-cream/55"
            >
              Reset
            </button>
          ) : null}
        </div>
        {selected.length === 0 ? (
          <p className="py-3 text-sm font-bold text-ink/50 dark:text-cream/50">
            Tap the items below in the order they should go.
          </p>
        ) : (
          <ol className="space-y-2">
            {selected.map((id, index) => (
              <li key={id}>
                <button
                  type="button"
                  disabled={status !== "answering"}
                  onClick={() => removeItem(id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl border-2 border-ink/12 bg-cream px-3 py-2.5 text-left text-sm font-bold transition hover:border-coral/60 disabled:cursor-default dark:border-white/12 dark:bg-ink/50 sm:text-base",
                    status === "correct" && "border-mint/60 bg-mint/10",
                  )}
                  aria-label={`Step ${index + 1}: ${itemById.get(id)?.text ?? ""}. Tap to remove.`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-extrabold text-cream dark:bg-cream dark:text-ink">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">{itemById.get(id)?.text}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>

      {remaining.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-ink/55 dark:text-cream/55">Items to place</h2>
          {remaining.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={status !== "answering"}
              onClick={() => addItem(item.id)}
              aria-label={item.text}
              className="flex w-full items-start gap-3 rounded-2xl border-2 border-ink/12 bg-white px-4 py-3 text-left text-sm font-bold leading-snug transition hover:border-ink/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 disabled:cursor-default dark:border-white/12 dark:bg-ink-soft dark:hover:border-white/35 sm:text-base"
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-ink/25 text-sm font-extrabold dark:border-white/25">
                +
              </span>
              <span className="min-w-0 flex-1">{item.text}</span>
            </button>
          ))}
        </section>
      ) : null}

      {status === "correct" && !teacherMode ? (
        <SolutionReveal
          explanation={screen.explanation}
          steps={screen.correctOrder.map((id) => itemById.get(id)?.text ?? id)}
        />
      ) : null}

      <ActionBar>
        {status === "answering" ? (
          <div className="flex items-center gap-3">
            {screen.hint ? (
              <HintButton
                onClick={showHint}
                disabled={hintVisible}
                label={hintVisible ? "Hint shown" : "Hint"}
                className="flex-1 sm:flex-none"
              />
            ) : null}
            <Button onClick={check} disabled={!completeSelection} className="flex-1 sm:ml-auto sm:flex-none">
              Check order
            </Button>
          </div>
        ) : status === "wrong" ? (
          <FeedbackPanel
            tone="wrong"
            title="Not quite"
            message="That order isn't right yet. Tap Try again and rearrange the steps."
            actionLabel="Try again"
            onAction={tryAgain}
            hideMessage={teacherMode}
          />
        ) : (
          <FeedbackPanel
            tone="correct"
            title="Correct!"
            message={teacherMode ? (screen.explanation ?? "That's the right order.") : undefined}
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
