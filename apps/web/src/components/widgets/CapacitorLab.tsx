import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { capacitancePf, chargePc, energyPj, fieldKvPerM, withinRelative } from "@/lib/capacitor";
import type { CapacitorLabWidget, WidgetProps } from "./types";

const W = 360;
const H = 200;
const CX = W / 2;
const CY = 92;

function formatValue(value: number, unit: string): string {
  if (Math.abs(value) >= 1000) return `${Math.round(value).toLocaleString("en-IN")} ${unit}`;
  if (Math.abs(value) >= 100) return `${Math.round(value)} ${unit}`;
  return `${value.toFixed(1)} ${unit}`;
}

export function CapacitorLab({ widget, onChange }: WidgetProps<CapacitorLabWidget>) {
  const config = widget.config ?? {};
  const [area, setArea] = useState(config.initialA ?? 0.02);
  const [gap, setGap] = useState(config.initialD ?? 2);
  const [k, setK] = useState(config.initialK ?? 1);
  const [voltage, setVoltage] = useState(config.initialV ?? 10);

  const capacitance = capacitancePf(area, gap, k);
  const charge = chargePc(capacitance, voltage);
  const energy = energyPj(capacitance, voltage);
  const field = fieldKvPerM(voltage, gap);

  const targetMetric = config.targetMetric;
  const targetValue = config.targetValue;
  const tolerance = config.tolerance ?? 0.02;
  const measured = targetMetric === "Q" ? charge : targetMetric === "U" ? energy : capacitance;
  const solved = targetValue != null && withinRelative(measured, targetValue, tolerance);

  useEffect(() => {
    onChange({
      C: capacitance,
      Q: charge,
      U: energy,
      E: field,
      K: k,
      A: area,
      d: gap,
      V: voltage,
      solved: solved ? 1 : 0,
    });
  }, [capacitance, charge, energy, field, k, area, gap, voltage, solved, onChange]);

  const plateHalf = 42 + area * 240;
  const gapPx = 26 + gap * 7;
  const leftPlate = CX - gapPx / 2;
  const rightPlate = CX + gapPx / 2;
  const targetLabel =
    targetMetric && targetValue != null
      ? `${targetMetric} = ${targetMetric === "U" ? Math.round(targetValue) : Math.round(targetValue)} ${targetMetric === "C" ? "pF" : targetMetric === "Q" ? "pC" : "pJ"}`
      : null;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Capacitor with plates of area ${area.toFixed(2)} square metres, ${gap.toFixed(1)} millimetres apart, dielectric constant ${k.toFixed(1)}, at ${voltage.toFixed(0)} volts. Capacitance ${capacitance.toFixed(1)} picofarads.`}
        >
          {/* Dielectric slab */}
          {k > 1.001 ? (
            <rect
              x={leftPlate + 3}
              y={CY - plateHalf}
              width={rightPlate - leftPlate - 6}
              height={plateHalf * 2}
              fill="#5ed6a4"
              opacity={Math.min(0.12 + (k - 1) * 0.08, 0.45)}
            />
          ) : null}

          {/* Field arrows */}
          {[-0.6, -0.2, 0.2, 0.6].map((fraction) => {
            const y = CY + fraction * plateHalf * 1.5;
            return (
              <g key={fraction} opacity="0.5">
                <line x1={leftPlate + 6} y1={y} x2={rightPlate - 6} y2={y} stroke="#4da8ff" strokeWidth="2" />
                <path d={`M${rightPlate - 6} ${y - 4} L${rightPlate} ${y} L${rightPlate - 6} ${y + 4} Z`} fill="#4da8ff" />
              </g>
            );
          })}

          {/* Plates */}
          <line x1={leftPlate} y1={CY - plateHalf} x2={leftPlate} y2={CY + plateHalf} stroke="#0e1b2c" strokeWidth="7" strokeLinecap="round" className="dark:stroke-cream" />
          <line x1={rightPlate} y1={CY - plateHalf} x2={rightPlate} y2={CY + plateHalf} stroke="#0e1b2c" strokeWidth="7" strokeLinecap="round" className="dark:stroke-cream" />
          <line x1={leftPlate} y1={CY - plateHalf} x2={leftPlate} y2={CY + plateHalf} stroke="#ffd23f" strokeWidth="2.5" strokeLinecap="round" />
          <line x1={rightPlate} y1={CY - plateHalf} x2={rightPlate} y2={CY + plateHalf} stroke="#ffd23f" strokeWidth="2.5" strokeLinecap="round" />

          <text x={(leftPlate + rightPlate) / 2} y={CY - plateHalf - 8} textAnchor="middle" className="fill-ink text-[11px] font-extrabold dark:fill-cream">
            d = {gap.toFixed(1)} mm · K = {k.toFixed(1)}
          </text>

          {/* Battery */}
          <g>
            <line x1={leftPlate} y1={CY + plateHalf} x2={leftPlate} y2={H - 18} className="stroke-ink/35 dark:stroke-white/35" strokeWidth="2" />
            <line x1={rightPlate} y1={CY + plateHalf} x2={rightPlate} y2={H - 18} className="stroke-ink/35 dark:stroke-white/35" strokeWidth="2" />
            <line x1={leftPlate} y1={H - 18} x2={CX - 10} y2={H - 18} className="stroke-ink/35 dark:stroke-white/35" strokeWidth="2" />
            <line x1={CX + 2} y1={H - 18} x2={rightPlate} y2={H - 18} className="stroke-ink/35 dark:stroke-white/35" strokeWidth="2" />
            <line x1={CX - 10} y1={H - 27} x2={CX - 10} y2={H - 9} className="stroke-ink dark:stroke-cream" strokeWidth="3" />
            <line x1={CX + 2} y1={H - 22} x2={CX + 2} y2={H - 14} className="stroke-ink dark:stroke-cream" strokeWidth="3" />
            <text x={CX + 34} y={H - 14} className="fill-ink text-[11px] font-extrabold dark:fill-cream">
              {voltage.toFixed(0)} V
            </text>
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Readout label="Capacitance C" value={formatValue(capacitance, "pF")} highlight={targetMetric === "C"} />
        <Readout label="Charge Q" value={formatValue(charge, "pC")} highlight={targetMetric === "Q"} />
        <Readout label="Energy U" value={formatValue(energy, "pJ")} highlight={targetMetric === "U"} />
        <Readout label="Field E" value={formatValue(field, "kV/m")} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">{targetLabel ? `Target: ${targetLabel}` : "Measured values"}</span>
        <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold tabular-nums", solved ? "bg-mint/30 text-ink" : "bg-volt text-ink")}>
          {solved ? "Target hit" : targetLabel ? "Not yet" : `${capacitance.toFixed(0)} pF`}
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <Slider label="Plate area A" value={area} display={`${area.toFixed(3)} m²`} min={0.005} max={0.1} step={0.001} onChange={setArea} />
        <Slider label="Separation d" value={gap} display={`${gap.toFixed(1)} mm`} min={0.5} max={5} step={0.1} onChange={setGap} />
        <Slider label="Dielectric constant K" value={k} display={k.toFixed(1)} min={1} max={5} step={0.1} onChange={setK} />
        <Slider label="Battery voltage V" value={voltage} display={`${voltage.toFixed(0)} V`} min={0} max={24} step={1} onChange={setVoltage} />
      </div>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        C = ε₀KA / d. Change one quantity at a time and watch which readouts move.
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
