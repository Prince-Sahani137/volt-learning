import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { formatForce, type ChargeSandboxWidget, type WidgetProps } from "./types";

const K = 9e9;

function clampPercent(value: number): number {
  return Math.min(88, Math.max(12, value));
}

export function ChargeSandbox({ widget, onChange }: WidgetProps<ChargeSandboxWidget>) {
  const config = widget.config ?? {};
  const draggable = config.draggable ?? true;
  const [q1, setQ1] = useState(config.initialQ1 ?? 2);
  const [q2, setQ2] = useState(config.initialQ2 ?? -2);
  const [pos1, setPos1] = useState(24);
  const [pos2, setPos2] = useState(76);
  const [dragging, setDragging] = useState<"a" | "b" | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const distancePct = Math.abs(pos2 - pos1);
  const distance = 0.5 + (distancePct / 76) * 4.5;
  const sameSign = q1 * q2 > 0 ? 1 : 0;
  const force = K * Math.abs(q1 * q2) * 1e-12 / (distance * distance);
  const direction = q1 * q2 > 0 ? "Repel" : q1 * q2 < 0 ? "Attract" : "No force";

  useEffect(() => {
    onChange({ q1, q2, sameSign, distance });
  }, [q1, q2, sameSign, distance, onChange]);

  const moveCharge = (which: "a" | "b", clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const pct = clampPercent(((clientX - rect.left) / rect.width) * 100);
    if (which === "a") setPos1(pct);
    else setPos2(pct);
  };

  const pointerDown = (which: "a" | "b") => (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggable) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(which);
  };

  const pointerMove = (which: "a" | "b") => (event: React.PointerEvent<HTMLButtonElement>) => {
    if (dragging !== which) return;
    moveCharge(which, event.clientX);
  };

  const pointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (dragging) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // pointer capture may already be released
      }
    }
    setDragging(null);
  };

  const nudge = (which: "a" | "b", delta: number) => {
    if (which === "a") setPos1((p) => clampPercent(p + delta));
    else setPos2((p) => clampPercent(p + delta));
  };

  const chargeButton = (which: "a" | "b", q: number, pos: number, setQ: (fn: (q: number) => number) => void) => {
    const positive = q > 0;
    return (
      <button
        type="button"
        aria-label={`Charge ${which.toUpperCase()}: ${q > 0 ? "plus" : "minus"} ${Math.abs(q)} microcoulombs. ${draggable ? "Drag or use arrow keys to move." : ""}`}
        className={cn(
          "absolute top-1/2 z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none select-none flex-col items-center justify-center rounded-full border-[3px] text-ink shadow-md transition active:cursor-grabbing focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50",
          positive ? "border-coral bg-coral/25" : "border-sky bg-sky/25",
          dragging === which && "scale-105",
        )}
        style={{ left: `${pos}%` }}
        onPointerDown={pointerDown(which)}
        onPointerMove={pointerMove(which)}
        onPointerUp={pointerUp}
        onPointerCancel={pointerUp}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            nudge(which, -4);
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            nudge(which, 4);
          }
        }}
        onClick={() => {
          if (!draggable) setQ((value) => -value);
        }}
      >
        <span className="text-base font-extrabold leading-none">
          {q > 0 ? "+" : "−"}
          {Math.abs(q)}
        </span>
        <span className="text-[10px] font-extrabold leading-none opacity-70">µC</span>
      </button>
    );
  };

  return (
    <div className="space-y-4">
      <div
        ref={trackRef}
        className="relative h-36 rounded-3xl border-2 border-ink/10 bg-cloud/70 dark:border-white/10 dark:bg-ink/60"
      >
        <div className="absolute inset-x-10 top-1/2 border-t-2 border-dashed border-ink/15 dark:border-white/15" />
        <div className="pointer-events-none absolute inset-x-0 top-2 flex justify-center text-xs font-bold text-ink/45 dark:text-cream/45">
          {draggable ? "Drag a charge (or use ← → keys)" : "Tap a charge to flip its sign"}
        </div>
        {chargeButton("a", q1, pos1, setQ1)}
        {chargeButton("b", q2, pos2, setQ2)}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setQ1((value) => (value === 0 ? 1 : -value))}
            className="rounded-2xl border-2 border-ink/15 bg-white px-3 py-2 text-sm font-extrabold transition hover:border-ink/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:border-white/15 dark:bg-ink-soft dark:hover:border-white/35"
          >
            Flip A sign
          </button>
          <button
            type="button"
            onClick={() => setQ2((value) => (value === 0 ? 1 : -value))}
            className="rounded-2xl border-2 border-ink/15 bg-white px-3 py-2 text-sm font-extrabold transition hover:border-ink/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:border-white/15 dark:bg-ink-soft dark:hover:border-white/35"
          >
            Flip B sign
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-ink/5 px-3 py-1 text-sm font-extrabold dark:bg-white/10">
            {direction === "Repel" ? "← ⚡ →" : direction === "Attract" ? "→ ⚡ ←" : "•"} {direction}
          </span>
          <span className="rounded-full bg-volt px-3 py-1 text-sm font-extrabold text-ink">{formatForce(force)}</span>
        </div>
      </div>
    </div>
  );
}
