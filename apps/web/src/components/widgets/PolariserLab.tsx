import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { malusIntensity } from "@/lib/waves";
import type { PolariserLabWidget, WidgetProps } from "./types";

const W = 360;
const H = 240;
const AXIS = 100;

export function PolariserLab({ widget, onChange }: WidgetProps<PolariserLabWidget>) {
  const config = widget.config ?? {};
  const [angle, setAngle] = useState(config.initialAngle ?? 0);

  const intensity = malusIntensity(angle);
  const target = config.targetIntensity;
  const tolerance = config.tolerance ?? 2;
  const solved = target != null && Math.abs(intensity - target) <= tolerance;

  useEffect(() => {
    onChange({ intensity, angle, solved: solved ? 1 : 0 });
  }, [intensity, angle, solved, onChange]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Unpolarised light through a fixed polariser, then an analyser at ${angle} degrees. Transmitted intensity ${intensity.toFixed(0)} percent.`}
        >
          <rect x="8" y="14" width={W - 16} height={H - 28} rx="12" className="fill-white/40 dark:fill-white/5" />

          {/* Incoming unpolarised wave */}
          <circle cx="34" cy={AXIS} r="6" fill="#f4b400" stroke="#0e1b2c" strokeWidth="2" />
          <path d={`M42 ${AXIS} q5 -14 10 0 t10 0 t10 0 t10 0`} fill="none" stroke="#f4b400" strokeWidth="2" opacity="0.85" />
          <path d={`M42 ${AXIS} q5 14 10 0 t10 0 t10 0`} fill="none" stroke="#f4b400" strokeWidth="1.6" opacity="0.4" />

          {/* Fixed polariser */}
          <g>
            <ellipse cx="115" cy={AXIS} rx="7" ry="48" fill="#4da8ff" fillOpacity="0.18" stroke="#4da8ff" strokeWidth="2" />
            {[-32, -16, 0, 16, 32].map((dy) => (
              <line key={dy} x1="108" y1={AXIS + dy} x2="122" y2={AXIS + dy} stroke="#4da8ff" strokeWidth="1.6" opacity="0.7" />
            ))}
            <text x="115" y={AXIS + 74} textAnchor="middle" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">
              polariser
            </text>
          </g>

          {/* Analyser rotated by theta */}
          <g transform={`rotate(${angle} 230 ${AXIS})`}>
            <ellipse cx="230" cy={AXIS} rx="7" ry="48" fill="#5ed6a4" fillOpacity="0.16" stroke="#5ed6a4" strokeWidth="2" />
            {[-32, -16, 0, 16, 32].map((dy) => (
              <line key={dy} x1="223" y1={AXIS + dy} x2="237" y2={AXIS + dy} stroke="#5ed6a4" strokeWidth="1.6" opacity="0.75" />
            ))}
            <line x1="230" y1={AXIS - 48} x2="230" y2={AXIS - 64} stroke="#369e74" strokeWidth="1.4" strokeDasharray="4 4" opacity="0.75" />
          </g>
          <text x="230" y={AXIS + 74} textAnchor="middle" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">
            analyser
          </text>
          <text x="230" y={AXIS - 74} textAnchor="middle" className="fill-ink text-[10px] font-extrabold dark:fill-cream">
            θ = {angle}°
          </text>

          {/* Transmitted beam */}
          <line
            x1="238"
            y1={AXIS}
            x2="332"
            y2={AXIS}
            stroke="#ffd23f"
            strokeWidth={2 + intensity / 40}
            strokeLinecap="round"
            opacity={0.25 + intensity / 130}
          />
          <path d={`M332 ${AXIS} l-8 -6 v12 Z`} fill="#ffd23f" opacity={0.25 + intensity / 130} />

          {/* Intensity bar */}
          <text x="215" y="196" textAnchor="middle" className="fill-ink text-[10px] font-extrabold dark:fill-cream">
            {intensity.toFixed(0)}% of the light through the first polariser
          </text>
          <text x="20" y="217" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">
            transmitted
          </text>
          <rect x="90" y="206" width="250" height="14" rx="7" className="fill-ink/10 dark:fill-white/10" />
          <rect x="90" y="206" width={(250 * intensity) / 100} height="14" rx="7" fill="#ffd23f" />
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Readout label="Analyser angle θ" value={`${angle}°`} />
        <Readout label="Transmitted intensity" value={`${intensity.toFixed(0)}%`} highlight={target != null} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">
          {target != null ? `Target: ${target}% transmission` : "Malus's law"}
        </span>
        <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold tabular-nums", solved ? "bg-mint/30 text-ink" : "bg-volt text-ink")}>
          {solved ? "Target hit" : target != null ? "Not yet" : "I = I₀ cos²θ"}
        </span>
      </div>

      <label className="block rounded-2xl border-2 border-ink/10 bg-white px-3 py-2 dark:border-white/10 dark:bg-ink/40">
        <span className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold">Analyser angle θ</span>
          <span className="rounded-full bg-cloud px-2 py-0.5 text-xs font-extrabold tabular-nums text-ink dark:bg-white/10 dark:text-cream">{angle}°</span>
        </span>
        <input
          type="range"
          className="volt-range mt-1.5 w-full"
          min={0}
          max={90}
          step={1}
          value={angle}
          aria-label="Analyser angle"
          onChange={(event) => setAngle(Number(event.target.value))}
        />
      </label>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        Cross the analyser with the polariser (θ = 90°) and no light gets through.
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
