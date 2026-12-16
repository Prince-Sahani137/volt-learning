import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { axialFieldMicroTesla, equatorialFieldMicroTesla } from "@/lib/magnetism";
import type { MagnetFieldWidget, WidgetProps } from "./types";

const W = 360;
const H = 230;
const CY = 118;

type FieldLine = "axial" | "equatorial";

function formatField(value: number): string {
  if (value >= 100) return `${value.toFixed(0)} µT`;
  if (value >= 10) return `${value.toFixed(1)} µT`;
  return `${value.toFixed(2)} µT`;
}

export function MagnetField({ widget, onChange }: WidgetProps<MagnetFieldWidget>) {
  const config = widget.config ?? {};
  const moment = config.moment ?? 1;
  const [distance, setDistance] = useState(config.initialDistance ?? 40);
  const [line, setLine] = useState<FieldLine>(config.initialLine ?? "axial");

  const field = line === "axial" ? axialFieldMicroTesla(moment, distance) : equatorialFieldMicroTesla(moment, distance);
  const target = config.targetValue;
  const tolerance = config.tolerance ?? 0.03;
  const solved = target != null && Math.abs(field - target) <= tolerance * target;

  useEffect(() => {
    onChange({ B: field, r: distance, axial: line === "axial" ? 1 : 0, solved: solved ? 1 : 0 });
  }, [field, distance, line, solved, onChange]);

  const probeX = line === "axial" ? 240 + ((distance - 10) / 50) * 86 : 180;
  const probeY = line === "axial" ? CY : 88 - ((distance - 10) / 50) * 64;
  const arrowLength = 10 + 26 * Math.min(1, field / 150);
  const arrowX2 = line === "axial" ? probeX + arrowLength : probeX - arrowLength;
  const fieldLabelX = line === "axial" ? Math.min(probeX, 304) : 196;
  const fieldLabelY = line === "axial" ? CY + 32 : Math.max(16, probeY - 10);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Bar magnet with magnetic moment ${moment} ampere metre squared. Probe at ${distance} centimetres on the ${line} line; magnetic field ${formatField(field)}.`}
        >
          <defs>
            <marker id="magnet-field-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#f4b400" />
            </marker>
          </defs>
          <rect x="8" y="8" width={W - 16} height={H - 16} rx="12" className="fill-white/40 dark:fill-white/5" />

          {/* Dipole field loops */}
          {[
            { rx: 76, ry: 36 },
            { rx: 112, ry: 56 },
          ].map((loop) => (
            <ellipse
              key={loop.rx}
              cx="180"
              cy={CY}
              rx={loop.rx}
              ry={loop.ry}
              fill="none"
              className="stroke-ink/15 dark:stroke-white/15"
              strokeWidth="1.4"
              strokeDasharray="4 5"
            />
          ))}

          {/* Guide lines */}
          <line x1="26" y1={CY} x2="336" y2={CY} className="stroke-ink/15 dark:stroke-white/15" strokeWidth="1.4" strokeDasharray="3 5" />
          <line x1="180" y1="18" x2="180" y2="200" className="stroke-ink/15 dark:stroke-white/15" strokeWidth="1.4" strokeDasharray="3 5" />

          {/* Bar magnet */}
          <rect x="132" y="101" width="48" height="34" rx="4" fill="#4da8ff" />
          <rect x="180" y="101" width="48" height="34" rx="4" fill="#ff6b5e" />
          <text x="156" y="123" textAnchor="middle" className="fill-white text-[14px] font-black">
            S
          </text>
          <text x="204" y="123" textAnchor="middle" className="fill-white text-[14px] font-black">
            N
          </text>

          {/* Probe */}
          <circle cx={probeX} cy={probeY} r="6" fill="#ffd23f" stroke="#0e1b2c" strokeWidth="2" />
          <line
            x1={probeX}
            y1={probeY}
            x2={arrowX2}
            y2={probeY}
            stroke="#f4b400"
            strokeWidth="3"
            strokeLinecap="round"
            markerEnd="url(#magnet-field-arrow)"
          />
          <text
            x={fieldLabelX}
            y={fieldLabelY}
            textAnchor={line === "axial" ? "middle" : "start"}
            className="fill-ink text-[10px] font-extrabold dark:fill-cream"
          >
            B = {formatField(field)}
          </text>

          <text x="24" y={CY - 10} className="fill-ink/50 text-[9px] font-bold dark:fill-white/50">
            axis
          </text>
          <text x="188" y="30" className="fill-ink/50 text-[9px] font-bold dark:fill-white/50">
            equatorial line
          </text>

          <text x={W / 2} y={H - 14} textAnchor="middle" className="fill-ink/55 text-[10px] font-bold dark:fill-white/55">
            Probe: {distance} cm from the centre, on the {line} line
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Readout label="Field B" value={formatField(field)} highlight={target != null} />
        <Readout label="Distance r" value={`${distance} cm`} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">
          {target != null ? `Target: B = ${formatField(target)}` : "Field of a bar magnet"}
        </span>
        <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold tabular-nums", solved ? "bg-mint/30 text-ink" : "bg-volt text-ink")}>
          {solved ? "Target hit" : target != null ? "Not yet" : formatField(field)}
        </span>
      </div>

      <div className="flex gap-2" role="group" aria-label="Probe position">
        {(["axial", "equatorial"] as FieldLine[]).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setLine(option)}
            aria-pressed={line === option}
            className={cn(
              "flex-1 rounded-2xl border-2 px-3 py-2 text-sm font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50",
              line === option
                ? "border-ink bg-ink text-volt dark:border-volt dark:bg-volt dark:text-ink"
                : "border-ink/15 bg-white hover:border-ink/35 dark:border-white/15 dark:bg-ink/40 dark:hover:border-white/35",
            )}
          >
            {option === "axial" ? "On the axis" : "Equatorial line"}
          </button>
        ))}
      </div>

      <label className="block rounded-2xl border-2 border-ink/10 bg-white px-3 py-2 dark:border-white/10 dark:bg-ink/40">
        <span className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold">Distance from centre</span>
          <span className="rounded-full bg-cloud px-2 py-0.5 text-xs font-extrabold tabular-nums text-ink dark:bg-white/10 dark:text-cream">
            {distance} cm
          </span>
        </span>
        <input
          type="range"
          className="volt-range mt-1.5 w-full"
          min={10}
          max={60}
          step={1}
          value={distance}
          aria-label="Distance from centre"
          onChange={(event) => setDistance(Number(event.target.value))}
        />
      </label>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        On the axis the field is twice the equatorial field at the same distance; both fall as 1/r³.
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
