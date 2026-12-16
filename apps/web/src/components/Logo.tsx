import { Link } from "react-router";
import { cn } from "@/lib/cn";

/**
 * The Volt brand mark: navy tile with the yellow lightning mascot, drawn as
 * inline SVG so it stays crisp and on-brand in every browser (an emoji glyph
 * rendered washed-out on some systems).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={cn("shrink-0", className ?? "h-10 w-10")} role="img" aria-label="Volt">
      <rect width="120" height="120" rx="28" fill="#0e1b2c" className="stroke-ink/20 dark:stroke-white/30" strokeWidth="3" />
      <path d="M66 14 30 68h22l-6 38 40-58H64z" fill="#ffd23f" stroke="#0e1b2c" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="49" cy="58" r="4.2" fill="#0e1b2c" />
      <circle cx="63" cy="58" r="4.2" fill="#0e1b2c" />
      <path d="M50 66q6 6 12 0" fill="none" stroke="#0e1b2c" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, showBeta = true }: { className?: string; showBeta?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="Volt home"
      className={cn(
        "flex items-center gap-2.5 rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50",
        className,
      )}
    >
      <LogoMark className="h-10 w-10 drop-shadow-[0_2px_0_rgba(14,27,44,0.18)] dark:drop-shadow-[0_2px_0_rgba(0,0,0,0.5)]" />
      <span className="text-xl font-black tracking-tight">Volt</span>
      {showBeta ? (
        <span className="hidden rounded-full border-2 border-ink/10 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-ink/55 sm:inline-block dark:border-white/10 dark:text-cream/55">
          Beta
        </span>
      ) : null}
    </Link>
  );
}
