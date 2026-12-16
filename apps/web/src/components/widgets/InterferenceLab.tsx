import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { fringeWidthMm } from "@/lib/waves";
import type { InterferenceLabWidget, WidgetProps } from "./types";

const W = 360;
const H = 220;
const AXIS = 110;
const SCREEN_X = 312;
const SCREEN_W = 30;

export function InterferenceLab({ widget, onChange }: WidgetProps<InterferenceLabWidget>) {
  const config = widget.config ?? {};
  const [lambda, setLambda] = useState(config.initialLambda ?? 500);
  const [slit, setSlit] = useState(config.initialSlitSeparation ?? 0.4);
  const [distance, setDistance] = useState(config.initialScreenDistance ?? 1);

  const beta = fringeWidthMm(lambda, slit, distance);
  const targetBeta = config.targetBeta;
  const tolerance = config.tolerance ?? 0.02;
  const solved = targetBeta != null && Number.isFinite(beta) && Math.abs(beta - targetBeta) / targetBeta <= tolerance;

  useEffect(() => {
    onChange({ beta, lambda, d: slit, D: distance, solved: solved ? 1 : 0 });
  }, [beta, lambda, slit, distance, solved, onChange]);

  const betaPx = Math.min(64, Math.max(7, beta * 10));
  const bands = [];
  for (let y = 34; y < 186; y += 2) {
    const intensity = Math.cos((Math.PI * (y - AXIS)) / betaPx) ** 2;
    bands.push({ y, intensity });
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Young's double slit with wavelength ${lambda} nanometres, slit separation ${slit.toFixed(2)} millimetres and screen ${distance.toFixed(1)} metres away. Fringe width ${beta.toFixed(2)} millimetres.`}
        >
          <rect x="8" y="20" width={W - 16} height={H - 40} rx="12" className="fill-white/40 dark:fill-white/5" />

          {/* Source */}
          <circle cx="38" cy={AXIS} r="7" fill="#f4b400" stroke="#0e1b2c" strokeWidth="2" />
          <path d={`M46 ${AXIS} q8 -10 16 0 t16 0`} fill="none" stroke="#f4b400" strokeWidth="2" opacity="0.8" />

          {/* Slit barrier */}
          <g className="fill-ink dark:fill-cream">
            <rect x="92" y="30" width="6" height="66" rx="2" />
            <rect x="92" y="106" width="6" height="8" rx="2" />
            <rect x="92" y="124" width="6" height="66" rx="2" />
          </g>
          <text x="95" y="24" textAnchor="middle" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">
            d = {slit.toFixed(2)} mm
          </text>

          {/* Rays from each slit to the screen centre */}
          <line x1="98" y1="102" x2={SCREEN_X} y2={AXIS} stroke="#4da8ff" strokeWidth="1.2" opacity="0.75" />
          <line x1="98" y1="118" x2={SCREEN_X} y2={AXIS} stroke="#4da8ff" strokeWidth="1.2" opacity="0.75" />
          <line x1="98" y1="102" x2={SCREEN_X} y2={AXIS + betaPx * 2} stroke="#4da8ff" strokeWidth="0.9" opacity="0.4" strokeDasharray="4 4" />
          <line x1="98" y1="118" x2={SCREEN_X} y2={AXIS + betaPx * 2} stroke="#4da8ff" strokeWidth="0.9" opacity="0.4" strokeDasharray="4 4" />

          {/* Screen and fringes */}
          <rect x={SCREEN_X} y="30" width={SCREEN_W} height="160" rx="3" fill="#0e1b2c" opacity="0.9" />
          {bands.map(({ y, intensity }) => (
            <rect
              key={y}
              x={SCREEN_X + 2}
              y={y}
              width={SCREEN_W - 4}
              height="2"
              fill="#ffd23f"
              opacity={0.08 + intensity * 0.9}
            />
          ))}
          <text x={SCREEN_X + SCREEN_W / 2} y="204" textAnchor="middle" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">
            screen
          </text>

          {/* Fringe width marker */}
          <g>
            <line x1={SCREEN_X - 12} y1={AXIS} x2={SCREEN_X - 12} y2={AXIS + betaPx} stroke="#5ed6a4" strokeWidth="1.5" />
            <line x1={SCREEN_X - 16} y1={AXIS} x2={SCREEN_X - 8} y2={AXIS} stroke="#5ed6a4" strokeWidth="1.5" />
            <line x1={SCREEN_X - 16} y1={AXIS + betaPx} x2={SCREEN_X - 8} y2={AXIS + betaPx} stroke="#5ed6a4" strokeWidth="1.5" />
            <text x={SCREEN_X - 20} y={AXIS + betaPx / 2 + 3} textAnchor="end" className="fill-mint text-[9px] font-extrabold" style={{ fill: "#369e74" }}>
              β
            </text>
          </g>

          <text x="16" y={H - 14} className="fill-ink/50 text-[9px] font-bold dark:fill-white/50">
            λ = {lambda} nm · D = {distance.toFixed(1)} m · β = λD/d
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Readout label="Fringe width β" value={`${beta.toFixed(2)} mm`} highlight={targetBeta != null} />
        <Readout label="Wavelength λ" value={`${lambda} nm`} />
        <Readout label="Slit gap d" value={`${slit.toFixed(2)} mm`} />
        <Readout label="Screen distance D" value={`${distance.toFixed(1)} m`} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">
          {targetBeta != null ? `Target: β = ${targetBeta.toFixed(2)} mm` : "Fringe pattern"}
        </span>
        <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold tabular-nums", solved ? "bg-mint/30 text-ink" : "bg-volt text-ink")}>
          {solved ? "Target hit" : targetBeta != null ? "Not yet" : `${beta.toFixed(2)} mm`}
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-3">
        <Slider label="Wavelength λ" value={lambda} display={`${lambda} nm`} min={400} max={700} step={10} onChange={setLambda} />
        <Slider label="Slit separation d" value={slit} display={`${slit.toFixed(2)} mm`} min={0.1} max={1} step={0.05} onChange={setSlit} />
        <Slider label="Screen distance D" value={distance} display={`${distance.toFixed(1)} m`} min={0.5} max={2} step={0.1} onChange={setDistance} />
      </div>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        Wider fringes come from a longer wavelength, a smaller slit gap, or a farther screen.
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
