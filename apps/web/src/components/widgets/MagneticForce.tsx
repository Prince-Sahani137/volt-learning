import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { magneticForce, orbitRadius } from "@/lib/magnetic";
import type { MagneticForceWidget, WidgetProps } from "./types";

const W = 360;
const H = 220;
const CX = 180;
const CY = 112;

function formatForce(newtons: number): string {
  return `${(newtons / 1e-15).toFixed(newtons >= 1e-14 ? 0 : 1)} fN`;
}

function formatRadius(metres: number): string {
  if (metres < 0.01) return `${(metres * 1000).toFixed(1)} mm`;
  return `${(metres * 100).toFixed(2)} cm`;
}

export function MagneticForce({ widget, onChange }: WidgetProps<MagneticForceWidget>) {
  const config = widget.config ?? {};
  const [speed, setSpeed] = useState(config.initialSpeed ?? 1);
  const [field, setField] = useState(config.initialField ?? 0.2);

  const force = magneticForce(speed, field);
  const radius = orbitRadius(speed, field);
  const radiusPx = Math.min(100, Math.max(22, (radius / 0.1) * 150));

  const targetMetric = config.targetMetric;
  const targetValue = config.targetValue;
  const tolerance = config.tolerance ?? 0.02;
  const measured = targetMetric === "r" ? radius : force;
  const solved =
    targetValue != null &&
    Number.isFinite(measured) &&
    Math.abs(measured - targetValue) / Math.abs(targetValue) <= tolerance;

  useEffect(() => {
    onChange({ F: force, r: radius, speed, B: field, solved: solved ? 1 : 0 });
  }, [force, radius, speed, field, solved, onChange]);

  const velocityLength = 34 + speed * 3.2;
  const orbitCenterY = CY - radiusPx;
  const targetLabel =
    targetMetric === "r"
      ? `Target: r = ${formatRadius(targetValue ?? 0)}`
      : targetMetric === "F"
        ? `Target: F = ${formatForce(targetValue ?? 0)}`
        : "Force and path";

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Proton moving at ${speed.toFixed(1)} times ten to the six metres per second through a ${field.toFixed(2)} tesla field pointing into the page. Magnetic force ${formatForce(force)}, orbit radius ${formatRadius(radius)}.`}
        >
          <defs>
            <clipPath id="magnetic-plot">
              <rect x="10" y="10" width={W - 20} height={H - 20} rx="14" />
            </clipPath>
            <marker id="magnetic-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#ffd23f" />
            </marker>
            <marker id="magnetic-force-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#5ed6a4" />
            </marker>
          </defs>

          <rect x="10" y="10" width={W - 20} height={H - 20} rx="14" className="fill-white/40 dark:fill-white/5" />

          {/* Field pointing into the page */}
          <g clipPath="url(#magnetic-plot)" className="stroke-ink/30 dark:stroke-white/30">
            {[40, 80, 120, 160, 200, 240, 280, 320].map((x) =>
              [40, 80, 120, 160, 200].map((y) => (
                <g key={`${x}-${y}`} strokeWidth="1.6" strokeLinecap="round">
                  <line x1={x - 3} y1={y - 3} x2={x + 3} y2={y + 3} />
                  <line x1={x - 3} y1={y + 3} x2={x + 3} y2={y - 3} />
                </g>
              )),
            )}
          </g>
          <text x={16} y={26} className="fill-ink/50 text-[10px] font-bold dark:fill-white/50">
            B = {field.toFixed(2)} T, into the page
          </text>

          {/* Circular path */}
          <g clipPath="url(#magnetic-plot)">
            <circle
              cx={CX}
              cy={orbitCenterY}
              r={radiusPx}
              fill="none"
              stroke="#5ed6a4"
              strokeWidth="1.6"
              strokeDasharray="5 5"
              opacity="0.75"
            />
          </g>

          {/* Velocity */}
          <line
            x1={CX}
            y1={CY}
            x2={CX + velocityLength}
            y2={CY}
            stroke="#ffd23f"
            strokeWidth="3"
            strokeLinecap="round"
            markerEnd="url(#magnetic-arrow)"
          />
          <text x={CX + velocityLength / 2} y={CY + 30} textAnchor="middle" className="fill-ink text-[10px] font-extrabold dark:fill-cream">
            v = {speed.toFixed(1)} × 10⁶ m/s
          </text>

          {/* Force, upward for a positive charge */}
          <line
            x1={CX}
            y1={CY}
            x2={CX}
            y2={CY - 46}
            stroke="#5ed6a4"
            strokeWidth="3"
            strokeLinecap="round"
            markerEnd="url(#magnetic-force-arrow)"
          />
          <text x={CX + 8} y={CY - 52} className="fill-ink text-[10px] font-extrabold dark:fill-cream">
            F = {formatForce(force)}
          </text>

          {/* Proton */}
          <circle cx={CX} cy={CY} r="13" fill="#f4b400" stroke="#0e1b2c" strokeWidth="2.5" />
          <text x={CX} y={CY + 4.5} textAnchor="middle" className="fill-ink text-[12px] font-black">
            +
          </text>

          <text x={W - 16} y={H - 16} textAnchor="end" className="fill-ink/50 text-[9px] font-bold dark:fill-white/50">
            r = mv / qB
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Readout label="Force F" value={formatForce(force)} highlight={targetMetric === "F"} />
        <Readout label="Path radius" value={formatRadius(radius)} highlight={targetMetric === "r"} />
        <Readout label="Speed" value={`${speed.toFixed(1)} × 10⁶ m/s`} />
        <Readout label="Field B" value={`${field.toFixed(2)} T`} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">{targetLabel}</span>
        <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold tabular-nums", solved ? "bg-mint/30 text-ink" : "bg-volt text-ink")}>
          {solved ? "Target hit" : targetMetric ? "Not yet" : formatForce(force)}
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <Slider label="Speed v" value={speed} display={`${speed.toFixed(1)} × 10⁶ m/s`} min={0.5} max={10} step={0.1} onChange={setSpeed} />
        <Slider label="Field B" value={field} display={`${field.toFixed(2)} T`} min={0.05} max={2} step={0.05} onChange={setField} />
      </div>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        The velocity is perpendicular to B, so sin θ = 1. Increase either slider and watch the force and the circle.
      </p>
    </div>
  );
}

function Slider({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block rounded-2xl border-2 border-ink/10 bg-white px-3 py-2 dark:border-white/10 dark:bg-ink/40">
      <span className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold">{label}</span>
        <span className="rounded-full bg-cloud px-2 py-0.5 text-xs font-extrabold tabular-nums text-ink dark:bg-white/10 dark:text-cream">{display}</span>
      </span>
      <input
        type="range"
        className="volt-range mt-1.5 w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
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
