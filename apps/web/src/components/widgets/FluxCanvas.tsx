import { useEffect, useMemo, useState } from "react";
import type { FluxCanvasWidget, WidgetProps } from "./types";

const E_RANGE = { min: 50, max: 1000, step: 50 };
const A_RANGE = { min: 0.5, max: 5, step: 0.5 };
const ANGLE_RANGE = { min: 0, max: 180, step: 1 };

const VIEW_W = 340;
const VIEW_H = 220;
const CX = 170;
const CY = 110;
const FIELD_TOP = 46;
const FIELD_BOTTOM = 174;

/** Denser field lines mean a stronger field: about one line per 30 N/C. */
function fieldLineYs(e: number): number[] {
  const count = Math.min(14, Math.max(4, Math.round(e / 30)));
  return Array.from({ length: count }, (_, index) => FIELD_TOP + (index * (FIELD_BOTTOM - FIELD_TOP)) / (count - 1));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function snapToStep(value: number, range: { min: number; max: number; step: number }): number {
  const stepped = Math.round((value - range.min) / range.step) * range.step + range.min;
  return clamp(Number(stepped.toFixed(2)), range.min, range.max);
}

/** Length of the edge-on surface segment in SVG units for a given area (m²). */
function surfaceLength(area: number): number {
  return 20 + 24 * area;
}

export function FluxCanvas({ widget, onChange }: WidgetProps<FluxCanvasWidget>) {
  const config = widget.config ?? {};
  const [e, setE] = useState(() => snapToStep(config.initialE ?? 200, E_RANGE));
  const [area, setArea] = useState(() => snapToStep(config.initialA ?? 2, A_RANGE));
  const [angle, setAngle] = useState(() => clamp(Math.round(config.initialAngle ?? 30), ANGLE_RANGE.min, ANGLE_RANGE.max));

  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const flux = e * area * cos;

  useEffect(() => {
    onChange({ E: e, A: area, angle, flux });
  }, [e, area, angle, flux, onChange]);

  const fieldYs = useMemo(() => fieldLineYs(e), [e]);

  const geometry = useMemo(() => {
    const length = surfaceLength(area);
    const half = length / 2;
    // The surface is seen edge-on. Its normal makes `angle` with E (+x).
    // Surface direction t is perpendicular to the normal n = (cos, sin).
    const tx = -sin;
    const ty = cos;
    const x1 = CX - half * tx;
    const y1 = CY - half * ty;
    const x2 = CX + half * tx;
    const y2 = CY + half * ty;

    // Which horizontal field lines actually pierce the segment?
    const crossingYs = new Set<number>();
    if (Math.abs(cos) > 1e-6) {
      for (const y of fieldYs) {
        const s = (y - CY) / cos;
        if (Math.abs(s) < half - 0.01) crossingYs.add(y);
      }
    }

    // Normal arrow: fixed length so it stays readable at every angle.
    const normalLength = 54;
    const nx2 = CX + normalLength * cos;
    const ny2 = CY + normalLength * sin;
    const head = 9;
    const baseX = nx2 - head * cos;
    const baseY = ny2 - head * sin;
    const perpX = -sin * 5;
    const perpY = cos * 5;

    // Label positions, kept inside the viewBox.
    const labelX = clamp(CX + (normalLength + 14) * cos, 16, VIEW_W - 16);
    const labelY = clamp(CY + (normalLength + 14) * sin + 4, 14, VIEW_H - 8);

    return { x1, y1, x2, y2, tx, ty, crossingYs, nx2, ny2, baseX, baseY, perpX, perpY, labelX, labelY };
  }, [area, angle, cos, sin, fieldYs]);

  const negative = flux < -0.05;
  const zeroish = Math.abs(flux) <= 1e-6;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1.05fr_1fr]">
        <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="h-auto w-full"
            role="img"
            aria-label={`Uniform field of ${e} newtons per coulomb passing through a surface of area ${area} square metres tilted at ${angle} degrees to the field. Flux is ${flux.toFixed(1)} newton metre squared per coulomb.`}
          >
            {/* Field label */}
            <text x="14" y="18" className="fill-ink/55 text-[12px] font-extrabold dark:fill-white/55">
              E = {e} N/C
            </text>

            {/* Uniform field lines with arrowheads */}
            {fieldYs.map((y) => {
              const crossing = geometry.crossingYs.has(y);
              return (
                <g key={y} className={crossing ? undefined : "stroke-ink/20 dark:stroke-white/20"}>
                  <line
                    x1="12"
                    y1={y}
                    x2="320"
                    y2={y}
                    stroke={crossing ? "#4da8ff" : undefined}
                    strokeWidth={crossing ? 2.4 : 1.4}
                    strokeLinecap="round"
                    className={crossing ? undefined : "stroke-ink/20 dark:stroke-white/20"}
                  />
                  <polygon
                    points={`326,${y} 316,${y - 4.5} 316,${y + 4.5}`}
                    fill={crossing ? "#4da8ff" : "currentColor"}
                    className={crossing ? undefined : "fill-ink/25 dark:fill-white/25"}
                  />
                </g>
              );
            })}

            {/* The surface, seen edge-on */}
            <line
              x1={geometry.x1}
              y1={geometry.y1}
              x2={geometry.x2}
              y2={geometry.y2}
              stroke="#0e1b2c"
              strokeWidth="11"
              strokeLinecap="round"
              opacity="0.18"
            />
            <line
              x1={geometry.x1}
              y1={geometry.y1}
              x2={geometry.x2}
              y2={geometry.y2}
              stroke="#f4b400"
              strokeWidth="7"
              strokeLinecap="round"
            />

            {/* Normal (area vector) */}
            <line
              x1={CX}
              y1={CY}
              x2={geometry.baseX}
              y2={geometry.baseY}
              stroke="#ff6b5e"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <polygon
              points={`${geometry.nx2},${geometry.ny2} ${geometry.baseX + geometry.perpX},${geometry.baseY + geometry.perpY} ${geometry.baseX - geometry.perpX},${geometry.baseY - geometry.perpY}`}
              fill="#ff6b5e"
            />
            <text x={geometry.labelX} y={geometry.labelY} textAnchor="middle" className="fill-coral text-[11px] font-extrabold">
              normal
            </text>

            <circle cx={CX} cy={CY} r="3.5" fill="#0e1b2c" className="fill-ink dark:fill-cream" />
          </svg>
          <p className="px-2 pb-1 text-center text-[11px] font-bold text-ink/50 dark:text-cream/50">
            Blue lines are the field lines passing through the surface. The yellow bar is the surface seen edge-on; the red arrow is its normal.
          </p>
        </div>

        <div className="space-y-3">
          <SliderRow
            label="Field strength E"
            value={e}
            min={E_RANGE.min}
            max={E_RANGE.max}
            step={E_RANGE.step}
            display={`${e} N/C`}
            onChange={(value) => setE(snapToStep(value, E_RANGE))}
          />
          <SliderRow
            label="Surface area A"
            value={area}
            min={A_RANGE.min}
            max={A_RANGE.max}
            step={A_RANGE.step}
            display={`${area.toFixed(1)} m²`}
            onChange={(value) => setArea(snapToStep(value, A_RANGE))}
          />
          <SliderRow
            label="Angle θ between E and normal"
            value={angle}
            min={ANGLE_RANGE.min}
            max={ANGLE_RANGE.max}
            step={ANGLE_RANGE.step}
            display={`${angle}°`}
            onChange={(value) => setAngle(Math.round(value))}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-ink/40">
        <div className="text-sm font-bold text-ink/60 dark:text-cream/60">
          Φ = E A cos θ
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={
              negative
                ? "rounded-full bg-coral px-3 py-1 text-sm font-extrabold text-ink"
                : "rounded-full bg-volt px-3 py-1 text-sm font-extrabold text-ink"
            }
          >
            Φ = {zeroish ? "0" : flux.toFixed(1)} N m²/C
          </span>
          <span className="rounded-full bg-ink/5 px-3 py-1 text-sm font-extrabold dark:bg-white/10">
            {negative ? "Negative flux" : zeroish ? "No lines cross" : `cos ${angle}° = ${cos.toFixed(2)}`}
          </span>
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
    <label className="block rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
      <span className="flex items-center justify-between gap-2 text-sm font-bold">
        <span>{label}</span>
        <span className="rounded-full bg-cloud px-2.5 py-0.5 font-extrabold text-ink dark:bg-white/10 dark:text-cream">{display}</span>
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
