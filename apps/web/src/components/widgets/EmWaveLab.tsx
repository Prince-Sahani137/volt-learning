import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { intensityWPerM2, magneticAmplitudeMicroTesla, wavelengthM } from "@/lib/emwaves";
import type { EmWaveLabWidget, WidgetProps } from "./types";

const W = 360;
const H = 230;
const AXIS_Y = 122;
const X0 = 30;
const X1 = 330;

export function EmWaveLab({ widget, onChange }: WidgetProps<EmWaveLabWidget>) {
  const config = widget.config ?? {};
  const [e0, setE0] = useState(config.initialE0 ?? 600);
  const [freqMHz, setFreqMHz] = useState(config.initialFrequency ?? 100);

  const freqHz = freqMHz * 1e6;
  const b0 = magneticAmplitudeMicroTesla(e0);
  const lambda = wavelengthM(freqHz);
  const intensity = intensityWPerM2(e0);

  const targetMetric = config.targetMetric;
  const targetValue = config.targetValue;
  const tolerance = config.tolerance ?? 0.02;
  const measured = targetMetric === "lambda" ? lambda : b0;
  const solved = targetValue != null && targetMetric != null && Math.abs(measured - targetValue) <= tolerance * targetValue;

  useEffect(() => {
    onChange({ E0: e0, B0: b0, freq: freqMHz, lambda, intensity, solved: solved ? 1 : 0 });
  }, [e0, b0, freqMHz, lambda, intensity, solved, onChange]);

  const eAmp = 16 + (e0 / 1000) * 66;
  const bAmp = 10 + (b0 / 3.333) * 36;
  const waveLengths = 2;
  const samples = 120;
  const ePath = Array.from({ length: samples + 1 }, (_, index) => {
    const t = index / samples;
    const x = X0 + t * (X1 - X0);
    const y = AXIS_Y - Math.sin(t * Math.PI * 2 * waveLengths) * eAmp;
    return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
  const bPath = Array.from({ length: samples + 1 }, (_, index) => {
    const t = index / samples;
    const x = X0 + t * (X1 - X0);
    const depth = Math.sin(t * Math.PI * 2 * waveLengths) * bAmp;
    return `${index === 0 ? "M" : "L"}${(x + depth * 0.55).toFixed(1)} ${(AXIS_Y - depth * 0.4).toFixed(1)}`;
  }).join(" ");

  const targetLabel = targetMetric === "lambda" ? "λ" : "B0";

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Plane electromagnetic wave with electric field amplitude ${e0} volts per metre, magnetic field amplitude ${b0.toFixed(2)} microtesla, frequency ${freqMHz} megahertz, wavelength ${lambda.toFixed(1)} metres.`}
        >
          <rect x="8" y="8" width={W - 16} height={H - 16} rx="12" className="fill-white/40 dark:fill-white/5" />
          {/* Propagation axis */}
          <line x1={X0 - 6} y1={AXIS_Y} x2={X1 + 8} y2={AXIS_Y} className="stroke-ink/40 dark:stroke-white/40" strokeWidth="1.5" />
          <text x={X1 + 4} y={AXIS_Y - 8} textAnchor="end" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">
            c →
          </text>

          {/* Electric field (vertical, yellow) */}
          <g className="stroke-volt" fill="none" strokeWidth="1.2" opacity="0.55">
            {Array.from({ length: 25 }, (_, index) => {
              const t = index / 24;
              const x = X0 + t * (X1 - X0);
              const y = AXIS_Y - Math.sin(t * Math.PI * 2 * waveLengths) * eAmp;
              return <line key={`e-${index}`} x1={x} y1={AXIS_Y} x2={x} y2={y} />;
            })}
          </g>
          <path d={ePath} fill="none" stroke="#f4b400" strokeWidth="2.8" strokeLinecap="round" />

          {/* Magnetic field (depth, blue) */}
          <g className="stroke-sky" fill="none" strokeWidth="1.2" opacity="0.55">
            {Array.from({ length: 25 }, (_, index) => {
              const t = index / 24;
              const x = X0 + t * (X1 - X0);
              const depth = Math.sin(t * Math.PI * 2 * waveLengths) * bAmp;
              return <line key={`b-${index}`} x1={x} y1={AXIS_Y} x2={x + depth * 0.55} y2={AXIS_Y - depth * 0.4} />;
            })}
          </g>
          <path d={bPath} fill="none" stroke="#4da8ff" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx={X0 + (X1 - X0) * 0.75} cy={AXIS_Y} r="3" className="fill-ink dark:fill-cream" />
          <text x={X0 + (X1 - X0) * 0.75} y={AXIS_Y + 18} textAnchor="middle" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">
            E ⊥ B ⊥ c
          </text>

          <text x="20" y="30" className="fill-ink text-[10px] font-extrabold dark:fill-cream">
            E (yellow, vertical) · B (blue, into depth)
          </text>
          <text x={W / 2} y={H - 14} textAnchor="middle" className="fill-ink/55 text-[10px] font-bold dark:fill-white/55">
            B0 = E0 / c · λ = c / f · c = 3 × 10⁸ m/s
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Readout label="E0" value={`${e0} V/m`} />
        <Readout label="B0" value={`${b0.toFixed(2)} µT`} highlight={targetMetric === "B0"} />
        <Readout label="Wavelength λ" value={`${lambda >= 100 ? lambda.toFixed(0) : lambda.toFixed(1)} m`} highlight={targetMetric === "lambda"} />
        <Readout label="Intensity" value={`${intensity.toFixed(0)} W/m²`} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">
          {targetMetric && targetValue != null ? `Target: ${targetLabel} = ${targetValue}${targetMetric === "lambda" ? " m" : " µT"}` : "Electromagnetic wave in vacuum"}
        </span>
        <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold tabular-nums", solved ? "bg-mint/30 text-ink" : "bg-volt text-ink")}>
          {solved ? "Target hit" : targetMetric ? "Not yet" : `${freqMHz} MHz`}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Slider label="Electric field E0" valueLabel={`${e0} V/m`} min={10} max={1000} step={10} value={e0} onChange={setE0} ariaLabel="Electric field E0" />
        <Slider label="Frequency f" valueLabel={`${freqMHz} MHz`} min={10} max={300} step={5} value={freqMHz} onChange={setFreqMHz} ariaLabel="Frequency f" />
      </div>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        E0 and B0 are locked by the speed of light: changing E0 changes B0 in exactly the same ratio.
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
        <span className="text-sm font-bold">{label}</span>
        <span className="rounded-full bg-cloud px-2 py-0.5 text-xs font-extrabold tabular-nums text-ink dark:bg-white/10 dark:text-cream">{valueLabel}</span>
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
