import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { ChargeShareWidget, WidgetProps } from "./types";

const MINUS = "−";

function formatCharge(value: number): string {
  const sign = value < 0 ? MINUS : "+";
  return `${sign}${Math.abs(value).toFixed(1)} µC`;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function ChargeShare({ widget, onChange }: WidgetProps<ChargeShareWidget>) {
  const config = widget.config ?? {};
  const initialA = config.initialA ?? 8;
  const initialB = config.initialB ?? 0;
  const targetB = config.targetB ?? 2;
  const tolerance = config.tolerance ?? 0.05;
  const allowGround = config.allowGround ?? true;

  const [qA, setQA] = useState(initialA);
  const [qB, setQB] = useState(initialB);
  const [moves, setMoves] = useState(0);
  const [note, setNote] = useState("Two identical metal spheres. Choose a move.");

  const total = round1(qA + qB);
  const solved = Math.abs(qB - targetB) <= tolerance;

  useEffect(() => {
    onChange({ qA, qB, total, moves, solved: solved ? 1 : 0 });
  }, [qA, qB, total, moves, solved, onChange]);

  const touch = () => {
    const shared = round1((qA + qB) / 2);
    setQA(shared);
    setQB(shared);
    setMoves((m) => m + 1);
    setNote("They touched, so the charge split equally.");
  };

  const ground = (side: "A" | "B") => {
    if (side === "A") {
      setQA(0);
      setNote("Sphere A is earthed: its charge flowed into the ground.");
    } else {
      setQB(0);
      setNote("Sphere B is earthed: its charge flowed into the ground.");
    }
    setMoves((m) => m + 1);
  };

  const reset = () => {
    setQA(initialA);
    setQB(initialB);
    setMoves(0);
    setNote("Reset. Two identical metal spheres. Choose a move.");
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-3 dark:border-white/10 dark:bg-ink/60">
        <svg viewBox="0 0 340 200" className="h-auto w-full select-none" role="img" aria-label={`Sphere A has ${formatCharge(qA)} and sphere B has ${formatCharge(qB)}.`}>
          <Sphere x={96} y={96} q={qA} label="A" target={false} />
          <Sphere x={244} y={96} q={qB} label="B" target />

          {/* Sharing path */}
          <line x1={128} y1={70} x2={212} y2={70} className="stroke-ink/25 dark:stroke-white/25" strokeWidth="2" strokeDasharray="5 5" />
          <text x={170} y={58} textAnchor="middle" className="fill-ink/45 text-[10px] font-bold dark:fill-white/45">
            touch to share
          </text>

          {/* Ground rail */}
          {allowGround ? (
            <g>
              <line x1={170} y1={160} x2={170} y2={182} className="stroke-ink/40 dark:stroke-white/40" strokeWidth="3" />
              <line x1={148} y1={182} x2={192} y2={182} className="stroke-ink/40 dark:stroke-white/40" strokeWidth="3" />
              <line x1={156} y1={188} x2={184} y2={188} className="stroke-ink/40 dark:stroke-white/40" strokeWidth="3" />
              <text x={170} y={198} textAnchor="middle" className="fill-ink/45 text-[9px] font-bold dark:fill-white/45">
                ground
              </text>
            </g>
          ) : null}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">
          Target: B = {formatCharge(targetB)}
        </span>
        <span className="rounded-full bg-volt px-3 py-1 text-sm font-extrabold text-ink">
          B is {formatCharge(qB)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button
          type="button"
          onClick={touch}
          className="rounded-2xl border-2 border-ink/15 bg-white px-3 py-2.5 text-sm font-extrabold transition hover:border-ink/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-volt/50 dark:border-white/15 dark:bg-ink/40 dark:hover:border-white/35"
        >
          Touch A ↔ B
        </button>
        {allowGround ? (
          <>
            <button
              type="button"
              onClick={() => ground("A")}
              className="rounded-2xl border-2 border-ink/15 bg-white px-3 py-2.5 text-sm font-extrabold transition hover:border-ink/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-volt/50 dark:border-white/15 dark:bg-ink/40 dark:hover:border-white/35"
            >
              Ground A
            </button>
            <button
              type="button"
              onClick={() => ground("B")}
              className="rounded-2xl border-2 border-ink/15 bg-white px-3 py-2.5 text-sm font-extrabold transition hover:border-ink/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-volt/50 dark:border-white/15 dark:bg-ink/40 dark:hover:border-white/35"
            >
              Ground B
            </button>
          </>
        ) : null}
        <button
          type="button"
          onClick={reset}
          className="rounded-2xl border-2 border-dashed border-ink/20 px-3 py-2.5 text-sm font-extrabold text-ink/55 transition hover:border-ink/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/40 dark:border-white/20 dark:text-cream/55 dark:hover:border-white/40"
        >
          Start over
        </button>
      </div>

      <div
        className={cn(
          "rounded-2xl border-2 px-4 py-2.5 text-sm font-bold",
          solved ? "border-mint/50 bg-mint/15" : "border-ink/10 bg-white dark:border-white/10 dark:bg-ink/40",
        )}
      >
        <p>
          {solved
            ? "Target reached — B has the charge you wanted."
            : total === 0
              ? "Both spheres are neutral now. Start over to put the charge back."
              : note}
        </p>
        <p className="mt-0.5 text-xs text-ink/50 dark:text-cream/50">
          Total on the two spheres: {formatCharge(total)} · moves: {moves}
        </p>
      </div>
    </div>
  );
}

function Sphere({ x, y, q, label, target }: { x: number; y: number; q: number; label: string; target: boolean }) {
  const positive = q >= 0;
  const color = q === 0 ? "#c9c4b5" : positive ? "#f4b400" : "#4da8ff";
  return (
    <g>
      <line x1={x} y1={y + 32} x2={x} y2={y + 64} className="stroke-ink/35 dark:stroke-white/35" strokeWidth="4" />
      <line x1={x - 26} y1={y + 64} x2={x + 26} y2={y + 64} className="stroke-ink/35 dark:stroke-white/35" strokeWidth="4" />
      <circle
        cx={x}
        cy={y}
        r="32"
        fill={color}
        stroke={target ? "#0e1b2c" : "#0e1b2c"}
        strokeWidth={target ? 4 : 2}
        strokeDasharray={target ? "0" : "0"}
      />
      <text x={x} y={y + 6} textAnchor="middle" className="fill-ink text-[15px] font-black">
        {label}
      </text>
      <text x={x} y={y + 48} textAnchor="middle" className="fill-ink text-[12px] font-extrabold dark:fill-cream">
        {formatCharge(q)}
      </text>
    </g>
  );
}
