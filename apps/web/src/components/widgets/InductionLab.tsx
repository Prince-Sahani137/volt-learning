import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { inducedEmfMv, type InductionDirection } from "@/lib/induction";
import type { InductionLabWidget, WidgetProps } from "./types";

const W = 360;
const H = 250;

function formatEmf(value: number): string {
  const sign = value < -0.0005 ? "−" : "";
  return `${sign}${Math.abs(value).toFixed(2)} mV`;
}

export function InductionLab({ widget, onChange }: WidgetProps<InductionLabWidget>) {
  const config = widget.config ?? {};
  const [turns, setTurns] = useState(config.initialTurns ?? 200);
  const [speed, setSpeed] = useState(config.initialSpeed ?? 0.5);
  const [direction, setDirection] = useState<InductionDirection>(config.initialDirection ?? "towards");

  const emf = inducedEmfMv(turns, speed, direction);
  const target = config.targetEmf;
  const tolerance = config.tolerance ?? 0.02;
  const scale = target != null ? Math.abs(target) || 1 : 1;
  const solved = target != null && Math.abs(emf - target) <= tolerance * scale;

  useEffect(() => {
    onChange({
      emf,
      turns,
      speed,
      direction: direction === "towards" ? 1 : -1,
      solved: solved ? 1 : 0,
    });
  }, [emf, turns, speed, direction, solved, onChange]);

  const magnetShift = direction === "towards" ? 0 : -10;
  const arrowStart = 96 + magnetShift;
  const arrowLength = 22 + speed * 16;
  const arrowEnd = direction === "towards" ? arrowStart + arrowLength : arrowStart - arrowLength;
  const needleAngle = Math.min(1, Math.max(-1, emf / 4)) * 55;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Bar magnet moving ${direction} a coil of ${turns} turns at ${speed.toFixed(1)} metres per second. Induced EMF ${formatEmf(emf)}.`}
        >
          <defs>
            <marker id="induction-motion-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#f4b400" />
            </marker>
          </defs>
          <rect x="8" y="8" width={W - 16} height={H - 16} rx="12" className="fill-white/40 dark:fill-white/5" />

          {/* Flux lines towards the coil */}
          <g className="stroke-ink/25 dark:stroke-white/25" fill="none" strokeWidth="1.4" strokeDasharray="4 5">
            <path d="M132 98 C 168 84, 206 84, 240 92" />
            <path d="M132 114 C 168 114, 206 114, 240 110" />
            <path d="M132 122 C 168 132, 206 132, 240 128" />
          </g>

          {/* Coil */}
          <g fill="none" stroke="#e0a100" strokeWidth="2.5">
            {[238, 250, 262, 274, 286].map((x) => (
              <ellipse key={x} cx={x} cy="106" rx="7" ry="34" />
            ))}
          </g>
          <text x="262" y="56" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
            coil · N = {turns} turns
          </text>

          {/* Magnet */}
          <g transform={`translate(${magnetShift} 0)`}>
            <rect x="60" y="90" width="36" height="32" rx="4" fill="#4da8ff" />
            <rect x="96" y="90" width="36" height="32" rx="4" fill="#ff6b5e" />
            <text x="78" y="111" textAnchor="middle" className="fill-white text-[13px] font-black">
              S
            </text>
            <text x="114" y="111" textAnchor="middle" className="fill-white text-[13px] font-black">
              N
            </text>
          </g>

          {/* Motion arrow */}
          <line
            x1={arrowStart}
            y1="68"
            x2={arrowEnd}
            y2="68"
            stroke="#f4b400"
            strokeWidth="3"
            strokeLinecap="round"
            markerEnd="url(#induction-motion-arrow)"
          />
          <text x="160" y="58" textAnchor="middle" className="fill-ink text-[10px] font-extrabold dark:fill-cream">
            v = {speed.toFixed(1)} m/s
          </text>

          {/* Galvanometer */}
          <text x="62" y="160" textAnchor="middle" className="fill-ink/50 text-[8px] font-bold dark:fill-white/50">
            galvanometer
          </text>
          <circle cx="62" cy="190" r="22" className="fill-white/70 stroke-ink/40 dark:fill-white/5 dark:stroke-white/40" strokeWidth="2.5" />
          <line x1="62" y1="190" x2="62" y2="176" className="stroke-ink/25 dark:stroke-white/25" strokeWidth="1.4" strokeDasharray="2 2" />
          <g transform={`rotate(${needleAngle} 62 190)`}>
            <line x1="62" y1="190" x2="62" y2="172" stroke="#ff6b5e" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <circle cx="62" cy="190" r="3" className="fill-ink dark:fill-cream" />
          <text x="62" y="228" textAnchor="middle" className="fill-ink text-[11px] font-extrabold tabular-nums dark:fill-cream">
            {formatEmf(emf)}
          </text>
          <text x="104" y="196" className="fill-ink/50 text-[9px] font-bold dark:fill-white/50">
            {speed === 0 ? "no motion · no EMF" : direction === "towards" ? "flux increasing →" : "← flux decreasing"}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Readout label="Induced EMF" value={formatEmf(emf)} highlight={target != null} />
        <Readout label="Turns N" value={`${turns}`} />
        <Readout label="Speed v" value={`${speed.toFixed(1)} m/s`} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">
          {target != null ? `Target: EMF = ${formatEmf(target)}` : "Faraday's law"}
        </span>
        <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold tabular-nums", solved ? "bg-mint/30 text-ink" : "bg-volt text-ink")}>
          {solved ? "Target hit" : target != null ? "Not yet" : "ε = −N dΦ/dt"}
        </span>
      </div>

      <div className="flex gap-2" role="group" aria-label="Magnet direction">
        {(["towards", "away"] as InductionDirection[]).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setDirection(option)}
            aria-pressed={direction === option}
            className={cn(
              "flex-1 rounded-2xl border-2 px-3 py-2 text-sm font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50",
              direction === option
                ? "border-ink bg-ink text-volt dark:border-volt dark:bg-volt dark:text-ink"
                : "border-ink/15 bg-white hover:border-ink/35 dark:border-white/15 dark:bg-ink/40 dark:hover:border-white/35",
            )}
          >
            {option === "towards" ? "Towards coil" : "Away from coil"}
          </button>
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block rounded-2xl border-2 border-ink/10 bg-white px-3 py-2 dark:border-white/10 dark:bg-ink/40">
          <span className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold">Turns N</span>
            <span className="rounded-full bg-cloud px-2 py-0.5 text-xs font-extrabold tabular-nums text-ink dark:bg-white/10 dark:text-cream">{turns}</span>
          </span>
          <input
            type="range"
            className="volt-range mt-1.5 w-full"
            min={50}
            max={500}
            step={50}
            value={turns}
            aria-label="Turns N"
            onChange={(event) => setTurns(Number(event.target.value))}
          />
        </label>
        <label className="block rounded-2xl border-2 border-ink/10 bg-white px-3 py-2 dark:border-white/10 dark:bg-ink/40">
          <span className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold">Magnet speed v</span>
            <span className="rounded-full bg-cloud px-2 py-0.5 text-xs font-extrabold tabular-nums text-ink dark:bg-white/10 dark:text-cream">{speed.toFixed(1)} m/s</span>
          </span>
          <input
            type="range"
            className="volt-range mt-1.5 w-full"
            min={0}
            max={2}
            step={0.1}
            value={speed}
            aria-label="Magnet speed v"
            onChange={(event) => setSpeed(Number(event.target.value))}
          />
        </label>
      </div>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        More turns or a faster magnet gives a larger EMF; reversing the motion flips its sign.
      </p>
    </div>
  );
}

function Readout({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-2xl border-2 px-3 py-2",
        highlight ? "border-mint/50 bg-mint/15" : "border-ink/10 bg-white dark:border-white/10 dark:bg-ink/40",
      )}
    >
      <p className="text-[10px] font-extrabold uppercase tracking-wide text-ink/50 dark:text-cream/50">{label}</p>
      <p className="text-sm font-black tabular-nums">{value}</p>
    </div>
  );
}
