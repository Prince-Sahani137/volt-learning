import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { buildSolutionPlan, solutionNarration, type SolutionInput } from "@/lib/solution";
import { playStep, speak } from "@/lib/sound";
import { useSettingsStore } from "@/lib/store";
import { CheckIcon, RotateIcon } from "./icons";

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches),
  );
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return reduced;
}

/**
 * Animated "how it's solved" reveal shown after a correct answer.
 *
 * The answer pops in, then each step of the worked explanation slides onto a
 * dark stage one by one with a soft tick, a progress bar and a replay button.
 * The selected narration language (English or Hinglish) also reads the
 * solution aloud, and teacher mode keeps everything behind a reveal.
 */
export function SolutionReveal({
  answer,
  explanation,
  steps,
  teacherMode = false,
  heading = "How it's solved",
}: SolutionInput & { teacherMode?: boolean; heading?: string }) {
  const reduced = usePrefersReducedMotion();
  const narrationLanguage = useSettingsStore((state) => state.narrationLanguage);
  const stepsKeyInput = steps?.join("\u0001") ?? "";
  const plan = useMemo(
    () => buildSolutionPlan({ answer, explanation, steps }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [answer, explanation, stepsKeyInput],
  );
  const stepsKey = plan.steps.join("\u0001");
  const stepCount = plan.steps.length;
  const [visibleCount, setVisibleCount] = useState(reduced || teacherMode ? stepCount : 0);
  const [runId, setRunId] = useState(0);
  const rootRef = useRef<HTMLElement>(null);

  // Reveal one step at a time; reduced motion shows the whole solution at once.
  useEffect(() => {
    if (teacherMode) return;
    if (reduced || stepCount === 0) {
      setVisibleCount(stepCount);
      return;
    }
    setVisibleCount(0);
    const timers: number[] = [];
    plan.steps.forEach((_, index) => {
      timers.push(
        window.setTimeout(
          () => {
            setVisibleCount(index + 1);
            playStep();
          },
          380 + index * 1150,
        ),
      );
    });
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [runId, stepsKey, stepCount, reduced, teacherMode]);

  // Read the solution aloud in the selected language whenever it starts or replays.
  useEffect(() => {
    if (teacherMode) return;
    speak(solutionNarration(plan, narrationLanguage), narrationLanguage);
  }, [runId, teacherMode, stepsKey, answer, explanation, narrationLanguage, plan]);

  // Bring the animated solution into view on small screens.
  useEffect(() => {
    if (teacherMode) return;
    const timer = window.setTimeout(() => {
      rootRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [teacherMode, reduced]);

  if (teacherMode) {
    return (
      <details className="mt-4 rounded-2xl border-2 border-ink/12 bg-white px-4 py-3 dark:border-white/12 dark:bg-ink-soft">
        <summary className="cursor-pointer text-sm font-extrabold underline decoration-ink/30 underline-offset-2 dark:decoration-cream/30">
          Reveal solution
        </summary>
        <div className="mt-3 space-y-2 text-sm font-semibold sm:text-base">
          {plan.answer ? (
            <p>
              <span className="font-black">Answer:</span> {plan.answer}
            </p>
          ) : null}
          <ol className="space-y-1.5">
            {plan.steps.map((step, index) => (
              <li key={index} className="flex gap-2">
                <span className="font-black text-ink/50 dark:text-cream/50">{index + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </details>
    );
  }

  const progress = stepCount === 0 ? 100 : (Math.min(visibleCount, stepCount) / stepCount) * 100;

  return (
    <section
      ref={rootRef}
      aria-label={heading}
      aria-live="polite"
      className="anim-slide-up mt-4 scroll-mb-36 overflow-hidden rounded-3xl border-2 border-ink/15 bg-[#070c1b] text-cream shadow-[0_6px_0_0_rgba(14,27,44,0.15)] dark:border-white/15"
    >
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2ec4a6] text-[#070c1b]">
            <svg
              key={`check-${runId}`}
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path className="solution-check-path" d="M5 12.5l4.5 4.5L19 7" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-black uppercase tracking-[0.14em] text-[#ffd23f]">{heading}</p>
            <p className="text-xs font-bold tabular-nums text-cream/60">
              {stepCount === 0
                ? "Solved"
                : visibleCount === 0
                  ? "Solving…"
                  : `Step ${Math.min(visibleCount, stepCount)} of ${stepCount}`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setRunId((value) => value + 1)}
          aria-label="Replay solution animation"
          title="Replay solution"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-cream/85 transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd23f]/60"
        >
          <RotateIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="px-4 pb-4 pt-3">
        {plan.answer ? (
          <div className="anim-pop inline-flex max-w-full flex-wrap items-start gap-x-2 gap-y-0.5 rounded-2xl bg-[#ffd23f] px-3 py-2 text-sm font-black leading-snug text-[#070c1b] sm:text-base">
            <span aria-hidden="true" className="mt-0.5 text-[10px] uppercase tracking-widest opacity-60">
              Answer
            </span>
            <span className="min-w-0 break-words">{plan.answer}</span>
          </div>
        ) : (
          <div className="anim-pop inline-flex items-center gap-1.5 rounded-2xl bg-[#ffd23f] px-3 py-2 text-sm font-black text-[#070c1b]">
            <CheckIcon className="h-4 w-4" /> Correct sequence
          </div>
        )}

        {stepCount > 0 ? (
          <ol className="mt-3 space-y-2">
            {plan.steps.slice(0, visibleCount).map((step, index) => {
              const latest = index === visibleCount - 1;
              return (
                <li
                  key={`${runId}-${index}`}
                  className={cn(
                    "anim-slide-up flex items-start gap-3 rounded-2xl border px-3 py-2.5 text-sm font-semibold leading-relaxed sm:text-[15px]",
                    latest
                      ? "border-[#ffd23f]/60 bg-[#ffd23f]/10 shadow-[0_0_18px_rgba(255,210,63,0.12)]"
                      : "border-white/10 bg-white/[0.05]",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black",
                      latest ? "bg-[#ffd23f] text-[#070c1b]" : "bg-white/10 text-cream/80",
                    )}
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1 break-words text-cream/95">{step}</span>
                </li>
              );
            })}
          </ol>
        ) : null}
      </div>

      <div className="h-1.5 bg-white/10">
        <div
          className="h-full rounded-r-full bg-[#ffd23f] transition-[width] duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </section>
  );
}
