import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { dipAngleDeg, totalFieldMicroTesla } from "@/lib/magnetism";
import type { DipNeedleWidget, WidgetProps } from "./types";

const W = 360;
const H = 244;
const DIAL_X = 116;
const DIAL_Y = 116;
const DIAL_R = 62;
const COMPASS_X = 266;
const COMPASS_Y = 112;
const COMPASS_R = 44;

export function DipNeedle({ widget, onChange }: WidgetProps<DipNeedleWidget>) {
  const config = widget.config ?? {};
  const [bh, setBh] = useState(config.initialBH ?? 20);
  const [bv, setBv] = useState(config.initialBV ?? 20);
  const declination = config.declination ?? 11;

  const dip = dipAngleDeg(bh, bv);
  const total = totalFieldMicroTesla(bh, bv);
  const target = config.targetDip;
  const tolerance = config.tolerance ?? 2;
  const solved = target != null && Math.abs(dip - target) <= tolerance;

  useEffect(() => {
    onChange({ BH: bh, BV: bv, dip, B: total, solved: solved ? 1 : 0 });
  }, [bh, bv, dip, total, solved, onChange]);

  const tick = (angle: number) => {
    const rad = (angle * Math.PI) / 180;
    return {
      x1: DIAL_X + Math.cos(rad) * DIAL_R,
      y1: DIAL_Y - Math.sin(rad) * DIAL_R,
      x2: DIAL_X + Math.cos(rad) * (DIAL_R - 6),
      y2: DIAL_Y - Math.sin(rad) * (DIAL_R - 6),
    };
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Dip needle at ${dip.toFixed(0)} degrees. Horizontal component ${bh} microtesla, vertical component ${bv} microtesla, total field ${total.toFixed(1)} microtesla, declination ${declination} degrees.`}
        >
          <defs>
            <marker id="dip-needle-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#ff6b5e" />
            </marker>
            <marker id="dip-compass-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#4da8ff" />
            </marker>
          </defs>
          <rect x="8" y="8" width={W - 16} height={H - 16} rx="12" className="fill-white/40 dark:fill-white/5" />

          {/* Dip circle: horizontal baseline and semicircular dial */}
          <line x1={DIAL_X - DIAL_R - 10} y1={DIAL_Y} x2={DIAL_X + DIAL_R + 10} y2={DIAL_Y} className="stroke-ink/35 dark:stroke-white/35" strokeWidth="2" />
          <path
            d={`M${DIAL_X - DIAL_R} ${DIAL_Y} A${DIAL_R} ${DIAL_R} 0 0 1 ${DIAL_X + DIAL_R} ${DIAL_Y}`}
            fill="none"
            className="stroke-ink/45 dark:stroke-white/45"
            strokeWidth="2.5"
          />
          {[0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180].map((angle) => {
            const line = tick(angle);
            return <line key={angle} {...line} className="stroke-ink/45 dark:stroke-white/45" strokeWidth="1.5" />;
          })}
          {[0, 30, 60, 90].map((angle) => {
            const rad = (angle * Math.PI) / 180;
            return (
              <text
                key={angle}
                x={DIAL_X + Math.cos(rad) * (DIAL_R + 14)}
                y={DIAL_Y - Math.sin(rad) * (DIAL_R + 14) + 3}
                textAnchor="middle"
                className="fill-ink/50 text-[8px] font-bold dark:fill-white/50"
              >
                {angle}°
              </text>
            );
          })}

          {/* Needle rotates clockwise (downwards) by the dip angle */}
          <g transform={`rotate(${dip} ${DIAL_X} ${DIAL_Y})`}>
            <line
              x1={DIAL_X}
              y1={DIAL_Y}
              x2={DIAL_X + 46}
              y2={DIAL_Y}
              stroke="#ff6b5e"
              strokeWidth="3.5"
              strokeLinecap="round"
              markerEnd="url(#dip-needle-arrow)"
            />
          </g>
          <circle cx={DIAL_X} cy={DIAL_Y} r="5" className="fill-ink dark:fill-cream" />
          <text x={DIAL_X} y={DIAL_Y + 24} textAnchor="middle" className="fill-ink text-[11px] font-extrabold dark:fill-cream">
            δ = {dip.toFixed(0)}°
          </text>
          <text x={DIAL_X} y={DIAL_Y + 38} textAnchor="middle" className="fill-ink/50 text-[8px] font-bold dark:fill-white/50">
            dip circle
          </text>

          {/* Top-view compass showing declination */}
          <text x={COMPASS_X} y="34" textAnchor="middle" className="fill-ink/50 text-[9px] font-bold dark:fill-white/50">
            top view
          </text>
          <circle cx={COMPASS_X} cy={COMPASS_Y} r={COMPASS_R} className="fill-white/60 stroke-ink/35 dark:fill-white/5 dark:stroke-white/35" strokeWidth="2" />
          <line x1={COMPASS_X - 8} y1={COMPASS_Y} x2={COMPASS_X + 8} y2={COMPASS_Y} className="stroke-ink/25 dark:stroke-white/25" strokeWidth="1.4" />
          <line x1={COMPASS_X} y1={COMPASS_Y - 8} x2={COMPASS_X} y2={COMPASS_Y + 8} className="stroke-ink/25 dark:stroke-white/25" strokeWidth="1.4" />
          {/* Geographic north (yellow) */}
          <line x1={COMPASS_X} y1={COMPASS_Y} x2={COMPASS_X} y2={COMPASS_Y - COMPASS_R + 8} stroke="#f4b400" strokeWidth="2" strokeDasharray="4 3" />
          {/* Magnetic north rotated by declination */}
          <g transform={`rotate(${declination} ${COMPASS_X} ${COMPASS_Y})`}>
            <line
              x1={COMPASS_X}
              y1={COMPASS_Y + 10}
              x2={COMPASS_X}
              y2={COMPASS_Y - COMPASS_R + 8}
              stroke="#4da8ff"
              strokeWidth="3"
              strokeLinecap="round"
              markerEnd="url(#dip-compass-arrow)"
            />
          </g>
          <circle cx={COMPASS_X} cy={COMPASS_Y} r="3.5" className="fill-ink dark:fill-cream" />
          <text x={COMPASS_X} y={COMPASS_Y + COMPASS_R + 16} textAnchor="middle" className="fill-ink text-[10px] font-extrabold dark:fill-cream">
            D = {declination}°
          </text>
          <text x={COMPASS_X} y={COMPASS_Y + COMPASS_R + 28} textAnchor="middle" className="fill-ink/50 text-[8px] font-bold dark:fill-white/50">
            declination
          </text>

          <text x={W / 2} y={H - 14} textAnchor="middle" className="fill-ink/55 text-[10px] font-bold dark:fill-white/55">
            B_H = {bh} µT · B_V = {bv} µT · B = {total.toFixed(1)} µT
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Readout label="Horizontal B_H" value={`${bh} µT`} />
        <Readout label="Vertical B_V" value={`${bv} µT`} />
        <Readout label="Dip δ" value={`${dip.toFixed(0)}°`} highlight={target != null} />
        <Readout label="Total B" value={`${total.toFixed(1)} µT`} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">
          {target != null ? `Target: dip δ = ${target}°` : "Earth's magnetic field"}
        </span>
        <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold tabular-nums", solved ? "bg-mint/30 text-ink" : "bg-volt text-ink")}>
          {solved ? "Target hit" : target != null ? "Not yet" : `δ = ${dip.toFixed(0)}°`}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block rounded-2xl border-2 border-ink/10 bg-white px-3 py-2 dark:border-white/10 dark:bg-ink/40">
          <span className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold">Horizontal component B_H</span>
            <span className="rounded-full bg-cloud px-2 py-0.5 text-xs font-extrabold tabular-nums text-ink dark:bg-white/10 dark:text-cream">{bh} µT</span>
          </span>
          <input
            type="range"
            className="volt-range mt-1.5 w-full"
            min={0}
            max={50}
            step={1}
            value={bh}
            aria-label="Horizontal component B_H"
            onChange={(event) => setBh(Number(event.target.value))}
          />
        </label>
        <label className="block rounded-2xl border-2 border-ink/10 bg-white px-3 py-2 dark:border-white/10 dark:bg-ink/40">
          <span className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold">Vertical component B_V</span>
            <span className="rounded-full bg-cloud px-2 py-0.5 text-xs font-extrabold tabular-nums text-ink dark:bg-white/10 dark:text-cream">{bv} µT</span>
          </span>
          <input
            type="range"
            className="volt-range mt-1.5 w-full"
            min={0}
            max={60}
            step={1}
            value={bv}
            aria-label="Vertical component B_V"
            onChange={(event) => setBv(Number(event.target.value))}
          />
        </label>
      </div>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        tan δ = B_V / B_H and B = √(B_H² + B_V²). Declination is the angle between geographic and magnetic north.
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
