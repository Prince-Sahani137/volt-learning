import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { solveCircuit, type CircuitMode } from "@/lib/circuit";
import { withinRelative } from "@/lib/capacitor";
import type { CircuitLabWidget, WidgetProps } from "./types";

const W = 360;
const H = 210;
const TOP = 48;
const BOTTOM = 168;
const LEFT = 34;
const RIGHT = 326;

const MODE_LABEL: Record<CircuitMode, string> = {
  single: "One resistor",
  series: "Series",
  parallel: "Parallel",
};

function fmt(value: number, unit: string, digits = 2): string {
  return `${value.toFixed(digits)} ${unit}`;
}

export function CircuitLab({ widget, onChange }: WidgetProps<CircuitLabWidget>) {
  const config = widget.config ?? {};
  const initialMode = config.mode ?? "single";
  const allowModeSwitch = config.allowModeSwitch ?? false;
  const showInternal = config.showInternal ?? false;

  const [mode, setMode] = useState<CircuitMode>(initialMode);
  const [r1, setR1] = useState(config.initialR1 ?? 10);
  const [r2, setR2] = useState(config.initialR2 ?? 10);
  const [voltage, setVoltage] = useState(config.initialV ?? 6);
  const [internal, setInternal] = useState(config.internalResistance ?? 0);

  const result = solveCircuit({ mode, r1, r2, voltage, internalResistance: internal });
  const targetMetric = config.targetMetric;
  const targetValue = config.targetValue;
  const tolerance = config.tolerance ?? 0.02;
  const measured =
    targetMetric === "Req" ? result.req : targetMetric === "P" ? result.power : targetMetric === "terminalV" ? result.terminalV : result.current;
  const solved = targetValue != null && withinRelative(measured, targetValue, tolerance);

  useEffect(() => {
    onChange({
      I: result.current,
      Req: result.req,
      V1: result.v1,
      V2: result.v2,
      P: result.power,
      terminalV: result.terminalV,
      solved: solved ? 1 : 0,
    });
  }, [result.current, result.req, result.v1, result.v2, result.power, result.terminalV, solved, onChange]);

  const currentLabel = result.current < 0.01 ? "0.00 A" : result.current < 1 ? `${result.current.toFixed(2)} A` : `${result.current.toFixed(2)} A`;
  const targetLabel =
    targetMetric && targetValue != null
      ? `${targetMetric === "Req" ? "Equivalent resistance" : targetMetric === "P" ? "External power" : targetMetric === "terminalV" ? "Terminal voltage" : "Current"} = ${
          targetMetric === "Req" ? `${targetValue} Ω` : targetMetric === "P" ? `${targetValue} W` : targetMetric === "terminalV" ? `${targetValue} V` : `${targetValue} A`
        }`
      : null;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`${MODE_LABEL[mode]} circuit: ${voltage} volt cell, R1 ${r1} ohms${
            mode === "single" ? "" : `, R2 ${r2} ohms`
          }${internal > 0 ? `, internal resistance ${internal} ohms` : ""}. Current ${currentLabel}.`}
        >
          {/* Return wire, broken at the battery */}
          <path d={`M${LEFT} ${TOP} H${RIGHT} V${BOTTOM} H${LEFT} V78`} fill="none" className="stroke-ink/40 dark:stroke-white/40" strokeWidth="3" />
          <line x1={LEFT} y1={68} x2={LEFT} y2={TOP} className="stroke-ink/40 dark:stroke-white/40" strokeWidth="3" />

          {/* Battery */}
          <line x1={LEFT - 9} y1={68} x2={LEFT + 9} y2={68} className="stroke-ink dark:stroke-cream" strokeWidth="2.5" />
          <line x1={LEFT - 5} y1={78} x2={LEFT + 5} y2={78} className="stroke-ink dark:stroke-cream" strokeWidth="2.5" />
          <text x={LEFT + 12} y={72} className="fill-ink text-[10px] font-extrabold dark:fill-cream">
            {voltage.toFixed(0)} V
          </text>
          {internal > 0.001 ? (
            <text x={LEFT + 12} y={86} className="fill-ink/50 text-[9px] font-bold dark:fill-white/50">
              r = {internal.toFixed(1)} Ω
            </text>
          ) : null}

          {mode === "series" ? (
            <>
              <Resistor x={108} y={TOP} label="R1" value={`${r1.toFixed(1)} Ω`} />
              <Resistor x={196} y={TOP} label="R2" value={`${r2.toFixed(1)} Ω`} />
            </>
          ) : mode === "parallel" ? (
            <g>
              {/* Rails and branches */}
              <line x1={144} y1={TOP} x2={144} y2={142} className="stroke-ink/40 dark:stroke-white/40" strokeWidth="3" />
              <line x1={276} y1={TOP} x2={276} y2={142} className="stroke-ink/40 dark:stroke-white/40" strokeWidth="3" />
              <line x1={144} y1={82} x2={176} y2={82} className="stroke-ink/40 dark:stroke-white/40" strokeWidth="3" />
              <line x1={244} y1={82} x2={276} y2={82} className="stroke-ink/40 dark:stroke-white/40" strokeWidth="3" />
              <line x1={144} y1={142} x2={176} y2={142} className="stroke-ink/40 dark:stroke-white/40" strokeWidth="3" />
              <line x1={244} y1={142} x2={276} y2={142} className="stroke-ink/40 dark:stroke-white/40" strokeWidth="3" />
              <Resistor x={176} y={82} label="R1" value={`${r1.toFixed(1)} Ω`} width={68} valueAbove />
              <Resistor x={176} y={142} label="R2" value={`${r2.toFixed(1)} Ω`} width={68} valueAbove />
            </g>
          ) : (
            <Resistor x={144} y={TOP} label="R1" value={`${r1.toFixed(1)} Ω`} />
          )}

          {/* Current arrows */}
          {[72, 84, 96].map((x) => (
            <path key={x} d={`M${x} ${TOP - 10} l6 4 l-6 4`} fill="none" stroke="#f4b400" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          ))}

          {/* Ammeter */}
          <g>
            <circle cx={RIGHT} cy={TOP} r={14} fill="#fff" stroke="#0e1b2c" strokeWidth="2.5" className="dark:fill-ink" />
            <text x={RIGHT} y={TOP + 5} textAnchor="middle" className="fill-ink text-[12px] font-black dark:fill-cream">
              A
            </text>
            <text x={RIGHT - 20} y={TOP - 18} textAnchor="end" className="fill-ink text-[10px] font-extrabold dark:fill-cream">
              {currentLabel}
            </text>
          </g>

          <text x={W / 2} y={H - 14} textAnchor="middle" className="fill-ink/55 text-[10px] font-bold dark:fill-white/55">
            {mode === "parallel" ? "R1 and R2 share the same p.d." : mode === "series" ? "The same current passes through R1 and R2" : "One resistor across the cell"}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Readout label="Current I" value={currentLabel} highlight={targetMetric === "I"} />
        <Readout label="Equivalent R" value={fmt(result.req, "Ω", 1)} highlight={targetMetric === "Req"} />
        <Readout label="Terminal V" value={fmt(result.terminalV, "V", 2)} highlight={targetMetric === "terminalV"} />
        <Readout label="Power P" value={fmt(result.power, "W", 2)} highlight={targetMetric === "P"} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">{targetLabel ? `Target: ${targetLabel}` : "Measured values"}</span>
        <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold tabular-nums", solved ? "bg-mint/30 text-ink" : "bg-volt text-ink")}>
          {solved ? "Target hit" : targetLabel ? "Not yet" : currentLabel}
        </span>
      </div>

      {allowModeSwitch ? (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Circuit type">
          {(["single", "series", "parallel"] as CircuitMode[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setMode(option)}
              aria-pressed={mode === option}
              className={cn(
                "rounded-2xl border-2 px-3 py-1.5 text-sm font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50",
                mode === option
                  ? "border-ink bg-ink text-volt dark:border-volt dark:bg-volt dark:text-ink"
                  : "border-ink/15 bg-white hover:border-ink/35 dark:border-white/15 dark:bg-ink/40 dark:hover:border-white/35",
              )}
            >
              {MODE_LABEL[option]}
            </button>
          ))}
        </div>
      ) : null}

      <div className="grid gap-2.5 sm:grid-cols-2">
        <Slider label="Resistance R1" value={r1} display={`${r1.toFixed(1)} Ω`} min={1} max={30} step={0.5} onChange={setR1} />
        {mode !== "single" ? (
          <Slider label="Resistance R2" value={r2} display={`${r2.toFixed(1)} Ω`} min={1} max={30} step={0.5} onChange={setR2} />
        ) : null}
        <Slider label="Cell voltage V" value={voltage} display={`${voltage.toFixed(0)} V`} min={0} max={24} step={1} onChange={setVoltage} />
        {showInternal ? (
          <Slider label="Internal resistance r" value={internal} display={`${internal.toFixed(1)} Ω`} min={0} max={5} step={0.1} onChange={setInternal} />
        ) : null}
      </div>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        I = V / R. Change one value at a time and watch the ammeter respond.
      </p>
    </div>
  );
}

function Resistor({
  x,
  y,
  label,
  value,
  width = 60,
  valueAbove = false,
}: {
  x: number;
  y: number;
  label: string;
  value: string;
  width?: number;
  valueAbove?: boolean;
}) {
  return (
    <g>
      <rect x={x} y={y - 13} width={width} height={26} rx={5} fill="#ffd23f" stroke="#0e1b2c" strokeWidth="2.5" />
      <text x={x + width / 2} y={y + 4} textAnchor="middle" className="fill-ink text-[10px] font-black">
        {label}
      </text>
      <text x={x + width / 2} y={valueAbove ? y - 20 : y + 28} textAnchor="middle" className="fill-ink/60 text-[9px] font-bold dark:fill-white/60">
        {value}
      </text>
    </g>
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
