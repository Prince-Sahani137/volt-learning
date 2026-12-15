import type { ExploreScreen as ExploreScreenType, TaskOp } from "@volt/schema";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActionBar, FeedbackPanel } from "@/components/ActionBar";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { cn } from "@/lib/cn";
import { playCorrect } from "@/lib/sound";
import type { Reward } from "@/lib/store";
import type { ScreenActions } from "./types";

function compare(value: number, op: TaskOp, target: number): boolean {
  switch (op) {
    case ">=":
      return value >= target;
    case "<=":
      return value <= target;
    case ">":
      return value > target;
    case "<":
      return value < target;
    case "==":
      return Math.abs(value - target) < 1e-9;
    case "!=":
      return Math.abs(value - target) >= 1e-9;
  }
}

export function ExploreScreen({
  screen,
  onSolved,
  onNext,
  setMood,
  teacherMode = false,
}: { screen: ExploreScreenType } & ScreenActions) {
  const [metrics, setMetrics] = useState<Record<string, number>>({});
  const [interacted, setInteracted] = useState(false);
  const [solved, setSolved] = useState(false);
  const [reward, setReward] = useState<Reward | null>(null);
  const solvedRef = useRef(false);

  const handleMetrics = useCallback((next: Record<string, number>) => {
    setMetrics(next);
  }, []);

  useEffect(() => {
    if (solvedRef.current || !interacted) return;

    const task = screen.task;
    let complete = false;
    if (!task) {
      complete = true;
    } else {
      const value = metrics[task.metric];
      complete = typeof value === "number" && compare(value, task.op, task.value);
    }

    if (!complete) return;
    solvedRef.current = true;
    setSolved(true);
    const result = onSolved({
      firstTry: true,
      attempts: 1,
      hintsUsed: 0,
      widgetKind: screen.widget.kind,
    });
    setReward(result);
    setMood("happy");
    playCorrect();
  }, [interacted, metrics, screen.task, screen.widget.kind, onSolved, setMood]);

  return (
    <>
      <h1 className="mb-4 text-balance text-2xl font-black leading-tight sm:text-3xl">{screen.prompt}</h1>

      {screen.task ? (
        <div
          className={cn(
            "mb-4 flex items-start gap-3 rounded-2xl border-2 px-4 py-3 text-sm font-bold sm:text-base",
            solved ? "border-mint/50 bg-mint/15" : "border-volt-deep/45 bg-volt/20",
          )}
        >
          <span aria-hidden="true" className="text-lg leading-none">
            {solved ? "✅" : "🎯"}
          </span>
          <p>
            <span className="mr-1.5 uppercase tracking-wide opacity-60">{solved ? "Challenge complete" : "Challenge"}</span>
            {screen.task.description}
          </p>
        </div>
      ) : null}

      <div
        className="rounded-3xl border-2 border-ink/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-ink-soft sm:p-5"
        onPointerDown={() => setInteracted(true)}
        onKeyDown={() => setInteracted(true)}
        onInput={() => setInteracted(true)}
      >
        <WidgetRenderer widget={screen.widget} onChange={handleMetrics} />
      </div>

      <ActionBar>
        {solved ? (
          <FeedbackPanel
            tone="correct"
            title="Challenge complete!"
            message={screen.successText ?? "You got it."}
            actionLabel="Continue"
            onAction={onNext}
            xp={reward?.xpGained}
            hideMessage={teacherMode}
          />
        ) : (
          <p className="text-center text-sm font-bold text-ink/55 dark:text-cream/55">
            Play with the widget above — Continue unlocks when you solve the challenge.
          </p>
        )}
      </ActionBar>
    </>
  );
}
