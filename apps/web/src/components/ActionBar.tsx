import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./Button";
import { CheckIcon, CloseIcon } from "./icons";

export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-cream/95 backdrop-blur dark:border-white/10 dark:bg-ink/95">
      <div
        className="mx-auto w-full max-w-3xl px-4 py-3"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        {children}
      </div>
    </div>
  );
}

export function FeedbackPanel({
  tone,
  title,
  message,
  actionLabel,
  onAction,
  xp,
  secondaryAction,
  hideMessage = false,
}: {
  tone: "correct" | "wrong";
  title: string;
  message?: ReactNode;
  actionLabel: string;
  onAction: () => void;
  xp?: number;
  secondaryAction?: { label: string; onClick: () => void };
  /** Teacher mode: keep the explanation behind a deliberate reveal. */
  hideMessage?: boolean;
}) {
  const correct = tone === "correct";
  return (
    <div className="anim-slide-up flex flex-col gap-3 sm:flex-row sm:items-center">
      <div
        className={cn(
          "flex min-w-0 flex-1 items-start gap-3 rounded-2xl border-2 px-4 py-3",
          correct
            ? "border-mint/50 bg-mint/15"
            : "border-coral/45 bg-coral/10",
        )}
        role="status"
        aria-live="polite"
      >
        <span
          className={cn(
            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink",
            correct ? "bg-mint" : "bg-coral",
          )}
        >
          {correct ? <CheckIcon className="h-5 w-5" /> : <CloseIcon className="h-5 w-5" />}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-extrabold">{title}</p>
            {typeof xp === "number" && xp > 0 ? (
              <span className="rounded-full bg-volt px-2 py-0.5 text-xs font-extrabold text-ink">+{xp} XP</span>
            ) : null}
          </div>
          {message ? (
            hideMessage ? (
              <details className="mt-1">
                <summary className="cursor-pointer text-sm font-extrabold underline decoration-ink/30 underline-offset-2 hover:decoration-ink dark:decoration-cream/30 dark:hover:decoration-cream">
                  Reveal explanation
                </summary>
                <div className="mt-1.5 text-sm leading-relaxed sm:text-[15px]">{message}</div>
              </details>
            ) : (
              <div className="mt-1 text-sm leading-relaxed sm:text-[15px]">{message}</div>
            )
          ) : null}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {secondaryAction ? (
          <Button variant="secondary" onClick={secondaryAction.onClick} className="flex-1 sm:flex-none">
            {secondaryAction.label}
          </Button>
        ) : null}
        <Button onClick={onAction} className="flex-1 sm:flex-none">
          {actionLabel}
        </Button>
      </div>
    </div>
  );
}

export function HintButton({
  onClick,
  disabled,
  label = "Hint",
  className,
}: {
  onClick: () => void;
  disabled?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <Button variant="secondary" onClick={onClick} disabled={disabled} className={className}>
      <span aria-hidden="true">💡</span> {label}
    </Button>
  );
}
