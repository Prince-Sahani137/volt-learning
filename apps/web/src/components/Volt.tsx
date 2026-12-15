import { cn } from "@/lib/cn";

export type VoltMood = "idle" | "happy" | "thinking" | "oops" | "celebrate";

const VOLT_YELLOW = "#ffd23f";
const INK = "#0e1b2c";

/**
 * Volt — placeholder lightning mascot. Drawn as inline SVG so he is tiny,
 * crisp on any screen, and easy to swap for real artwork later.
 */
export function Volt({ mood = "idle", className }: { mood?: VoltMood; className?: string }) {
  const animation =
    mood === "happy" || mood === "celebrate"
      ? "anim-pop"
      : mood === "oops"
        ? "anim-shake"
        : mood === "thinking"
          ? ""
          : "anim-float";

  const happyEyes = mood === "happy" || mood === "celebrate";
  const oops = mood === "oops";
  const thinking = mood === "thinking";
  const pupilShift = thinking ? -1.6 : 0;

  return (
    <svg viewBox="0 0 120 140" className={cn("select-none", animation, className)} aria-hidden="true">
      <ellipse cx="60" cy="131" rx="27" ry="5" fill={INK} opacity="0.1" />

      {mood === "celebrate" ? (
        <g fill={VOLT_YELLOW} stroke={INK} strokeWidth="3" strokeLinejoin="round">
          <path d="M14 24l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
          <path d="M104 18l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" />
          <path d="M100 96l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
        </g>
      ) : null}

      <path
        d="M66 8 L22 76 H52 L44 132 L100 58 H68 Z"
        fill={VOLT_YELLOW}
        stroke={INK}
        strokeWidth="6"
        strokeLinejoin="round"
      />

      {happyEyes ? (
        <>
          <path d="M44 58q6-7 12 0" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M63 58q6-7 12 0" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="41" cy="68" r="4.5" fill="#ff6b5e" opacity="0.55" />
          <circle cx="77" cy="68" r="4.5" fill="#ff6b5e" opacity="0.55" />
        </>
      ) : oops ? (
        <>
          <path d="m44 53 9 6-9 6" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m76 53-9 6 9 6" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <circle cx="50" cy="58" r="5.6" fill={INK} />
          <circle cx="70" cy="58" r="5.6" fill={INK} />
          <circle cx={52 + pupilShift} cy="56" r="1.8" fill="#fff" />
          <circle cx={72 + pupilShift} cy="56" r="1.8" fill="#fff" />
          {thinking ? (
            <path d="M43 47q7-4 13-1" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          ) : null}
        </>
      )}

      {happyEyes ? (
        <path
          d={mood === "celebrate" ? "M48 71q12 15 24 0z" : "M50 71q10 10 20 0"}
          fill={mood === "celebrate" ? INK : "none"}
          stroke={INK}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : oops ? (
        <circle cx="60" cy="75" r="4.2" fill="none" stroke={INK} strokeWidth="3.8" />
      ) : thinking ? (
        <path d="M54 73q6 3 12 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      ) : (
        <path d="M52 72q8 7 16 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      )}
    </svg>
  );
}
