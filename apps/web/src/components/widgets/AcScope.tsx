import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { instantaneousVoltage, periodMs, rmsFromPeak } from "@/lib/ac";
import type { AcScopeWidget, WidgetProps } from "./types";

const W = 360;
const H = 220;
const PLOT_X = 34;
const PLOT_W = 304;
const PLOT_Y = 100;
const AMP = 62;

export function AcScope({ widget, onChange }: WidgetProps<AcScopeWidget>) {
  const config = widget.config ?? {};
  const [peak, setPeak] = useState(config.initialPeak ?? 311);
  const [freq, setFreq] = useState(config.initialFrequency ?? 50);
  const [cursor, setCursor] = useState(config.initialCursorMs ?? 5);

  const rms = rmsFromPeak(peak);
  const period = periodMs(freq);
  const instant = instantaneousVoltage(peak, freq, cursor);
  const target = config.targetRms;
  const tolerance = config.tolerance ?? 0.02;
  const solved = target != null && Math.abs(rms - target) <= tolerance * target;

  useEffect(() => {
    onChange({ V0: peak, rms, freq, period, instant, cursor, solved: solved ? 1 : 0 });
  }, [peak, freq, cursor, rms, period, instant, solved, onChange]);

  // Show two full cycles across the plot width.
  const cycles = 2;
  const path = Array.from({ length: 121 }, (_, index) => {
    const t = index / 120;
    const timeMs = t * cycles * period;
    const v = instantaneousVoltage(peak, freq, timeMs);
    return { x: PLOT_X + t * PLOT_W, y: PLOT_Y - (v / Math.max(peak, 1)) * AMP };
  });
  const line = path.map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
  const cursorX = PLOT_X + Math.min(1, cursor / (cycles * period)) * PLOT_W;
  const cursorY = PLOT_Y - (instant / Math.max(peak, 1)) * AMP;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`AC oscilloscope: peak ${peak} volts, RMS ${rms.toFixed(0)} volts, frequency ${freq} hertz, period ${period.toFixed(1)} milliseconds, instantaneous voltage at ${cursor} milliseconds is ${instant.toFixed(0)} volts.`}
        >
          <defs>
            <clipPath id="ac-scope-clip">
              <rect x={PLOT_X} y="18" width={PLOT_W} height="164" />
            </clipPath>
          </defs>
          <rect x="8" y="8" width={W - 16} height={H - 16} rx="12" className="fill-white/40 dark:fill-white/5" />
          {/* Grid */}
          <g className="stroke-ink/12 dark:stroke-white/12" strokeWidth="1">
            {[0, 0.25, 0.5, 0.75, 1].map((fraction) => (
              <line key={fraction} x1={PLOT_X + fraction * PLOT_W} y1="20" x2={PLOT_X + fraction * PLOT_W} y2="182" />
            ))}
            {[PLOT_Y - AMP, PLOT_Y - AMP / 2, PLOT_Y, PLOT_Y + AMP / 2, PLOT_Y + AMP].map((y) => (
              <line key={y} x1={PLOT_X} y1={y} x2={PLOT_X + PLOT_W} y2={y} />
            ))}
          </g>
          <line x1={PLOT_X} y1={PLOT_Y} x2={PLOT_X + PLOT_W} y2={PLOT_Y} className="stroke-ink/40 dark:stroke-white/40" strokeWidth="1.5" />

          {/* Wave */}
          <g clipPath="url(#ac-scope-clip)">
            <path d={line} fill="none" stroke="#f4b400" strokeWidth="2.8" strokeLinecap="round" />
          </g>

          {/* Peak markers */}
          <line x1={PLOT_X + PLOT_W * 0.125} y1={PLOT_Y - AMP} x2={PLOT_X + PLOT_W * 0.125} y2={PLOT_Y} className="stroke-sky" strokeWidth="1.4" strokeDasharray="3 3" />
          <text x={PLOT_X + PLOT_W * 0.125 + 6} y={PLOT_Y - AMP + 4} className="fill-sky text-[9px] font-extrabold">
            V0 = {peak} V
          </text>

          {/* Cursor */}
          <line x1={cursorX} y1="20" x2={cursorX} y2="182" stroke="#ff6b5e" strokeWidth="1.6" strokeDasharray="4 3" />
          <circle cx={cursorX} cy={cursorY} r="5" fill="#ff6b5e" stroke="#0e1b2c" strokeWidth="1.5" />

          <text x={PLOT_X} y="200" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">
            0
          </text>
          <text x={PLOT_X + PLOT_W} y="200" textAnchor="end" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">
            {(cycles * period).toFixed(0)} ms
          </text>
          <text x={W / 2} y={H - 8} textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
            v = V0 sin(2πft) · cursor at {cursor.toFixed(1)} ms gives {instant.toFixed(0)} V
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Readout label="Peak V0" value={`${peak} V`} />
        <Readout label="RMS" value={`${rms.toFixed(1)} V`} highlight={target != null} />
        <Readout label="Period T" value={`${period.toFixed(1)} ms`} />
        <Readout label="Instant v" value={`${instant.toFixed(0)} V`} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">
          {target != null ? `Target: RMS voltage = ${target} V` : "AC oscilloscope"}
        </span>
        <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold tabular-nums", solved ? "bg-mint/30 text-ink" : "bg-volt text-ink")}>
          {solved ? "Target hit" : target != null ? "Not yet" : `V_rms = ${rms.toFixed(1)} V`}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <Slider label="Peak V0" valueLabel={`${peak} V`} min={10} max={400} step={1} value={peak} onChange={setPeak} ariaLabel="Peak voltage V0" />
        <Slider label="Frequency f" valueLabel={`${freq} Hz`} min={10} max={100} step={1} value={freq} onChange={setFreq} ariaLabel="Frequency f" />
        <Slider label="Cursor" valueLabel={`${cursor.toFixed(1)} ms`} min={0} max={20} step={0.1} value={cursor} onChange={setCursor} ariaLabel="Time cursor" />
      </div>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        V_rms = V0/√2 and T = 1/f. The cursor reads the instantaneous value on the sine curve.
      </p>
    </div>
  );
}

function Slider({
  label,
  valueLabel,
  min,
  max,
  step,
  value,
  onChange,
  ariaLabel,
}: {
  label: string;
  valueLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  ariaLabel: string;
}) {
  return (
    <label className="block rounded-2xl border-2 border-ink/10 bg-white px-3 py-2 dark:border-white/10 dark:bg-ink/40">
      <span className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold">{label}</span>
        <span className="rounded-full bg-cloud px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-ink dark:bg-white/10 dark:text-cream">{valueLabel}</span>
      </span>
      <input
        type="range"
        className="volt-range mt-1.5 w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={ariaLabel}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function Readout({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={cn("rounded-2xl border-2 px-3 py-2", highlight ? "border-mint/50 bg-mint/15" : "border-ink/10 bg-white dark:border-white/10 dark:bg-ink/40")}>
      <p className="text-[10px] font-extrabold uppercase tracking-wide text-ink/50 dark:text-cream/50">{label}</p>
      <p className="text-sm font-black tabular-nums">{value}</p>
    </div>
  );
}
