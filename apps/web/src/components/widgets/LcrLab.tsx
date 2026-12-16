import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import {
  capacitiveReactance,
  impedance,
  inductiveReactance,
  phaseAngleDeg,
  resonantFrequencyHz,
  rmsCurrent,
} from "@/lib/ac";
import type { LcrLabWidget, WidgetProps } from "./types";

const W = 360;
const H = 196;
const PLOT_X = 42;
const PLOT_W = 296;
const PLOT_Y = 112;
const PLOT_H = 74;

function tone(z: number, xl: number, xc: number): string {
  if (Math.abs(xl - xc) < 0.05 * Math.max(xl, xc, 1)) return "Resonance · purely resistive";
  return xl > xc ? "Inductive · voltage leads current" : "Capacitive · current leads voltage";
}

export function LcrLab({ widget, onChange }: WidgetProps<LcrLabWidget>) {
  const config = widget.config ?? {};
  const resistance = config.resistance ?? 30;
  const voltage = config.voltage ?? 200;
  const [inductance, setInductance] = useState(config.initialL ?? 0.05);
  const [capacitance, setCapacitance] = useState(config.initialC ?? 10);
  const [freq, setFreq] = useState(config.initialFrequency ?? 50);

  const xl = inductiveReactance(freq, inductance);
  const xc = capacitiveReactance(freq, capacitance);
  const z = impedance(resistance, xl, xc);
  const current = rmsCurrent(voltage, resistance, xl, xc);
  const phase = phaseAngleDeg(resistance, xl, xc);
  const f0 = resonantFrequencyHz(inductance, capacitance);

  const target = config.targetCurrent;
  const tolerance = config.tolerance ?? 0.03;
  const solved = target != null && Math.abs(current - target) <= tolerance * target;

  useEffect(() => {
    onChange({ I: current, Z: z, XL: xl, XC: xc, phase, f0, freq, solved: solved ? 1 : 0 });
  }, [current, z, xl, xc, phase, f0, freq, solved, onChange]);

  // Current curve over a frequency window around resonance.
  const fMin = Math.max(10, f0 / 3);
  const fMax = f0 * 3;
  const iMax = voltage / resistance;
  const curve = Array.from({ length: 101 }, (_, index) => {
    const f = fMin + ((fMax - fMin) * index) / 100;
    const value = rmsCurrent(voltage, resistance, inductiveReactance(f, inductance), capacitiveReactance(f, capacitance));
    const norm = Math.min(1, value / Math.max(iMax, 0.001));
    return {
      x: PLOT_X + ((f - fMin) / (fMax - fMin)) * PLOT_W,
      y: PLOT_Y + PLOT_H - norm * PLOT_H,
    };
  });
  const curvePath = curve.map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
  const markerX = PLOT_X + Math.min(1, Math.max(0, (freq - fMin) / (fMax - fMin))) * PLOT_W;
  const markerY = PLOT_Y + PLOT_H - Math.min(1, current / Math.max(iMax, 0.001)) * PLOT_H;
  const resonantX = PLOT_X + Math.min(1, Math.max(0, (f0 - fMin) / (fMax - fMin))) * PLOT_W;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Series LCR circuit resonance curve. Frequency ${freq} hertz, resonance at ${f0.toFixed(0)} hertz. XL ${xl.toFixed(0)} ohms, XC ${xc.toFixed(0)} ohms, impedance ${z.toFixed(0)} ohms, current ${current.toFixed(2)} amperes.`}
        >
          <rect x="8" y="8" width={W - 16} height={H - 16} rx="12" className="fill-white/40 dark:fill-white/5" />
          {/* Axes */}
          <line x1={PLOT_X} y1={PLOT_Y} x2={PLOT_X} y2={PLOT_Y + PLOT_H} className="stroke-ink/40 dark:stroke-white/40" strokeWidth="1.5" />
          <line x1={PLOT_X} y1={PLOT_Y + PLOT_H} x2={PLOT_X + PLOT_W} y2={PLOT_Y + PLOT_H} className="stroke-ink/40 dark:stroke-white/40" strokeWidth="1.5" />
          {/* Resonance marker */}
          <line x1={resonantX} y1={PLOT_Y} x2={resonantX} y2={PLOT_Y + PLOT_H} className="stroke-mint" strokeWidth="1.4" strokeDasharray="4 3" />
          <text x={resonantX} y={PLOT_Y - 8} textAnchor="middle" className="fill-ink/60 text-[9px] font-extrabold dark:fill-white/60">
            f₀ = {f0.toFixed(0)} Hz
          </text>
          {/* Curve */}
          <path d={curvePath} fill="none" stroke="#f4b400" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx={markerX} cy={markerY} r="5.5" fill="#ff6b5e" stroke="#0e1b2c" strokeWidth="1.5" />
          <text x={PLOT_X} y={PLOT_Y + PLOT_H + 16} className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">
            {fMin.toFixed(0)} Hz
          </text>
          <text x={PLOT_X + PLOT_W} y={PLOT_Y + PLOT_H + 16} textAnchor="end" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">
            {fMax.toFixed(0)} Hz
          </text>
          <text x="14" y={PLOT_Y - 8} className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">
            I
          </text>
          <text x={PLOT_X + PLOT_W / 2} y={PLOT_Y + PLOT_H + 30} textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
            {tone(z, xl, xc)}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Readout label="Current I" value={`${current.toFixed(2)} A`} highlight={target != null} />
        <Readout label="Impedance Z" value={`${z.toFixed(1)} Ω`} />
        <Readout label="X_L / X_C" value={`${xl.toFixed(0)} / ${xc.toFixed(0)} Ω`} />
        <Readout label="Phase φ" value={`${phase.toFixed(0)}°`} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">
          {target != null ? `Target: RMS current = ${target} A` : `Series LCR · source ${voltage} V rms`}
        </span>
        <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold tabular-nums", solved ? "bg-mint/30 text-ink" : "bg-volt text-ink")}>
          {solved ? "Target hit" : target != null ? "Not yet" : `I = ${current.toFixed(2)} A`}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <Slider label="Frequency f" valueLabel={`${freq} Hz`} min={50} max={600} step={1} value={freq} onChange={setFreq} ariaLabel="Frequency f" />
        <Slider label="Inductance L" valueLabel={`${(inductance * 1000).toFixed(0)} mH`} min={0.01} max={0.2} step={0.01} value={inductance} onChange={setInductance} ariaLabel="Inductance L" />
        <Slider label="Capacitance C" valueLabel={`${capacitance} µF`} min={1} max={50} step={1} value={capacitance} onChange={setCapacitance} ariaLabel="Capacitance C" />
      </div>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        Z = √(R² + (X_L − X_C)²) and I = V/Z. At resonance X_L = X_C, so Z is minimum and I is maximum.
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
