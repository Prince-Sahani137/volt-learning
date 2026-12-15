import { useEffect, useMemo, useState } from "react";
import { formatForce, type CoulombGraphWidget, type WidgetProps } from "./types";

const K = 9e9;

const DEFAULT_Q_RANGE = { min: -5, max: 5, step: 0.5 };
const DEFAULT_R_RANGE = { min: 0.5, max: 5, step: 0.1 };

function clampToRange(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function CoulombGraph({ widget, onChange }: WidgetProps<CoulombGraphWidget>) {
  const config = widget.config ?? {};
  const q1Range = { ...DEFAULT_Q_RANGE, ...(config.q1Range ?? {}) };
  const q2Range = { ...DEFAULT_Q_RANGE, ...(config.q2Range ?? {}) };
  const rRange = { ...DEFAULT_R_RANGE, ...(config.rRange ?? {}) };

  const [q1, setQ1] = useState(() =>
    clampToRange(config.initial?.q1 ?? 1, -Math.max(Math.abs(q1Range.min), Math.abs(q1Range.max)), Math.max(Math.abs(q1Range.min), Math.abs(q1Range.max))),
  );
  const [q2, setQ2] = useState(() =>
    clampToRange(config.initial?.q2 ?? 1, -Math.max(Math.abs(q2Range.min), Math.abs(q2Range.max)), Math.max(Math.abs(q2Range.min), Math.abs(q2Range.max))),
  );
  const [r, setR] = useState(() => clampToRange(config.initial?.r ?? 2, rRange.min, rRange.max));

  const force = K * Math.abs(q1 * q2) * 1e-12 / (r * r);
  const interaction = q1 * q2;
  const direction = interaction > 0 ? "Repulsive" : interaction < 0 ? "Attractive" : "No force";

  useEffect(() => {
    onChange({ q1, q2, r, F: force });
  }, [q1, q2, r, force, onChange]);

  const chart = useMemo(() => {
    const width = 340;
    const height = 170;
    const padLeft = 34;
    const padRight = 12;
    const padTop = 12;
    const padBottom = 26;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const samples = 72;
    const maxForce = K * Math.abs(q1 * q2) * 1e-12 / (rRange.min * rRange.min);
    const safeMax = maxForce > 0 ? maxForce : 1;

    const points: Array<[number, number]> = [];
    for (let i = 0; i <= samples; i += 1) {
      const rv = rRange.min + ((rRange.max - rRange.min) * i) / samples;
      const fv = K * Math.abs(q1 * q2) * 1e-12 / (rv * rv);
      const x = padLeft + ((rv - rRange.min) / (rRange.max - rRange.min)) * plotW;
      const y = padTop + plotH - (fv / safeMax) * plotH;
      points.push([x, y]);
    }
    const curve = points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    const area = `${curve} L${(padLeft + plotW).toFixed(1)} ${(padTop + plotH).toFixed(1)} L${padLeft} ${(padTop + plotH).toFixed(1)} Z`;
    const markerX = padLeft + ((r - rRange.min) / (rRange.max - rRange.min)) * plotW;
    const markerY = padTop + plotH - (force / safeMax) * plotH;

    return { width, height, padLeft, padRight, padTop, padBottom, plotW, plotH, curve, area, markerX, markerY };
  }, [q1, q2, r, force, rRange.min, rRange.max]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <SliderRow
            label="Charge q₁"
            value={q1}
            min={q1Range.min}
            max={q1Range.max}
            step={q1Range.step ?? 0.5}
            display={`${q1 > 0 ? "+" : ""}${q1} µC`}
            onChange={setQ1}
          />
          <SliderRow
            label="Charge q₂"
            value={q2}
            min={q2Range.min}
            max={q2Range.max}
            step={q2Range.step ?? 0.5}
            display={`${q2 > 0 ? "+" : ""}${q2} µC`}
            onChange={setQ2}
          />
          <SliderRow
            label="Separation r"
            value={r}
            min={rRange.min}
            max={rRange.max}
            step={rRange.step ?? 0.1}
            display={`${r.toFixed(2)} m`}
            onChange={setR}
          />
        </div>

        <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-3 dark:border-white/10 dark:bg-ink/60">
          <svg
            viewBox={`0 0 ${chart.width} ${chart.height}`}
            className="h-auto w-full"
            role="img"
            aria-label={`Graph of force versus separation, currently ${formatForce(force)}`}
          >
            <line
              x1={chart.padLeft}
              y1={chart.padTop + chart.plotH}
              x2={chart.padLeft + chart.plotW}
              y2={chart.padTop + chart.plotH}
              className="stroke-ink/30 dark:stroke-white/30"
              strokeWidth="1.5"
            />
            <line
              x1={chart.padLeft}
              y1={chart.padTop}
              x2={chart.padLeft}
              y2={chart.padTop + chart.plotH}
              className="stroke-ink/30 dark:stroke-white/30"
              strokeWidth="1.5"
            />
            <path d={chart.area} fill="#ffd23f" opacity="0.22" />
            <path d={chart.curve} fill="none" stroke="#f4b400" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <line
              x1={chart.markerX}
              y1={chart.padTop}
              x2={chart.markerX}
              y2={chart.padTop + chart.plotH}
              stroke="#4da8ff"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <circle cx={chart.markerX} cy={chart.markerY} r="6" fill="#fff" stroke="#0e1b2c" strokeWidth="3" />
            <text x={chart.padLeft} y={chart.height - 8} className="fill-ink/60 text-[11px] font-bold dark:fill-white/60">
              r = {rRange.min} m
            </text>
            <text
              x={chart.padLeft + chart.plotW}
              y={chart.height - 8}
              textAnchor="end"
              className="fill-ink/60 text-[11px] font-bold dark:fill-white/60"
            >
              {rRange.max} m
            </text>
            <text x={8} y={chart.padTop + 8} className="fill-ink/60 text-[11px] font-bold dark:fill-white/60">
              F
            </text>
          </svg>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-ink/40">
        <div className="text-sm font-bold text-ink/60 dark:text-cream/60">Force on each charge</div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-volt px-3 py-1 text-sm font-extrabold text-ink">{formatForce(force)}</span>
          <span className="rounded-full bg-ink/5 px-3 py-1 text-sm font-extrabold dark:bg-white/10">{direction}</span>
        </div>
      </div>
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block rounded-2xl border-2 border-ink/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-ink/40">
      <span className="flex items-center justify-between gap-2 text-sm font-bold">
        <span>{label}</span>
        <span className="rounded-full bg-cloud px-2.5 py-0.5 font-extrabold text-ink dark:bg-white/10 dark:text-cream">{display}</span>
      </span>
      <input
        type="range"
        className="volt-range mt-2 w-full"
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
