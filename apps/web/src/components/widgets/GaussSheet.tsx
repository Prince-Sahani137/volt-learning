import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { GaussSheetWidget, WidgetProps } from "./types";

const EPSILON0 = 8.854e-12; // C² N⁻¹ m⁻²
const VIEW_W = 340;
const VIEW_H = 220;
const CX = 170;
const CY = 112;
const RADIUS_RANGE = { min: 0.4, max: 1.5, step: 0.1 };
const MIN_X = 24;
const MAX_X = 316;
const OUTSIDE_X = 308;
const CHARGE_R = 14;
/** How far the charge's centre must be from the centre for it to be clearly inside. */
const CLEARANCE = 16;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function snapRadius(value: number): number {
  const stepped = Math.round((value - RADIUS_RANGE.min) / RADIUS_RANGE.step) * RADIUS_RANGE.step + RADIUS_RANGE.min;
  return clamp(Number(stepped.toFixed(2)), RADIUS_RANGE.min, RADIUS_RANGE.max);
}

export function GaussSheet({ widget, onChange }: WidgetProps<GaussSheetWidget>) {
  const config = widget.config ?? {};
  const [q, setQ] = useState(() => clamp(Math.round(config.initialQ ?? 2), -10, 10));
  const [radius, setRadius] = useState(() => snapRadius(config.initialRadius ?? 1.2));
  const [chargeX, setChargeX] = useState(() => (config.initialEnclosed === false ? OUTSIDE_X : CX));
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const radiusPx = radius * 72;
  const distanceFromCenter = Math.abs(chargeX - CX);
  const enclosed = distanceFromCenter <= radiusPx - CLEARANCE;
  const flux = enclosed ? (q * 1e-9) / EPSILON0 : 0;

  useEffect(() => {
    onChange({ q, enclosed: enclosed ? 1 : 0, radius, flux });
  }, [q, enclosed, radius, flux, onChange]);

  const xFromClient = (clientX: number): number => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return chargeX;
    const svgX = ((clientX - rect.left) / rect.width) * VIEW_W;
    return clamp(svgX, MIN_X, MAX_X);
  };

  const pointerDown = (event: React.PointerEvent<SVGCircleElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    setChargeX(xFromClient(event.clientX));
  };

  const pointerMove = (event: React.PointerEvent<SVGCircleElement>) => {
    if (!dragging) return;
    setChargeX(xFromClient(event.clientX));
  };

  const pointerUp = (event: React.PointerEvent<SVGCircleElement>) => {
    if (dragging) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // pointer capture may already be released
      }
    }
    setDragging(false);
  };

  const positive = q >= 0;
  const chargeCopy = `${positive ? "+" : "−"}${Math.abs(q)} nC`;
  const enclosedColor = "#f4b400";
  const surfaceColor = enclosed ? enclosedColor : "#4da8ff";

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1.05fr_1fr] sm:items-center">
        <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label={`A ${chargeCopy} point charge is ${enclosed ? "inside" : "outside"} a circular Gaussian surface of radius ${radius.toFixed(2)} metres. Net flux is ${flux.toFixed(1)} newton metre squared per coulomb.`}
          >
            <text x="14" y="18" className="fill-ink/55 text-[12px] font-extrabold dark:fill-white/55">
              q = {chargeCopy}
            </text>

            {/* Gaussian surface */}
            <circle
              cx={CX}
              cy={CY}
              r={radiusPx}
              fill={surfaceColor}
              fillOpacity={enclosed ? 0.14 : 0.06}
              stroke={surfaceColor}
              strokeWidth="3"
              strokeDasharray="7 6"
              className="transition-colors"
            />
            <text x={CX} y={CY - radiusPx - 8} textAnchor="middle" className="fill-ink/55 text-[11px] font-extrabold dark:fill-white/55">
              Gaussian surface
            </text>

            {/* Radial field hints around the charge */}
            {Array.from({ length: 8 }, (_, index) => {
              const a = (index * Math.PI) / 4;
              const r1 = CHARGE_R + 5;
              const r2 = CHARGE_R + 15;
              return (
                <line
                  key={index}
                  x1={chargeX + r1 * Math.cos(a)}
                  y1={CY + r1 * Math.sin(a)}
                  x2={chargeX + r2 * Math.cos(a)}
                  y2={CY + r2 * Math.sin(a)}
                  stroke={surfaceColor}
                  strokeOpacity="0.45"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              );
            })}

            {/* The charge — draggable horizontally */}
            <circle
              cx={chargeX}
              cy={CY}
              r={CHARGE_R}
              fill={positive ? "#ff6b5e" : "#4da8ff"}
              stroke="#0e1b2c"
              strokeWidth="3"
              className={cn("cursor-grab touch-none focus-visible:outline-none", dragging && "cursor-grabbing")}
              tabIndex={0}
              role="slider"
              aria-label={`Charge position: ${chargeCopy} is ${enclosed ? "inside" : "outside"} the Gaussian surface. Use left and right arrow keys to move it.`}
              aria-valuemin={MIN_X}
              aria-valuemax={MAX_X}
              aria-valuenow={Math.round(chargeX)}
              onPointerDown={pointerDown}
              onPointerMove={pointerMove}
              onPointerUp={pointerUp}
              onPointerCancel={pointerUp}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  setChargeX((x) => clamp(x - 6, MIN_X, MAX_X));
                } else if (event.key === "ArrowRight") {
                  event.preventDefault();
                  setChargeX((x) => clamp(x + 6, MIN_X, MAX_X));
                }
              }}
            />
            <text
              x={chargeX}
              y={CY + 5}
              textAnchor="middle"
              className="pointer-events-none fill-ink text-[14px] font-black"
            >
              {positive ? "+" : "−"}
            </text>

            <text x="14" y={VIEW_H - 10} className="fill-ink/50 text-[11px] font-bold dark:fill-white/50">
              {enclosed ? "Charge is enclosed" : "Charge is outside"}
            </text>
          </svg>
          <p className="px-2 pb-1 text-center text-[11px] font-bold text-ink/50 dark:text-cream/50">
            Drag the charge into or out of the dashed surface (or use ← → keys).
          </p>
        </div>

        <div className="space-y-3">
          <label className="block rounded-2xl border-2 border-ink/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-ink/40">
            <span className="flex items-center justify-between gap-2 text-sm font-bold">
              <span>Surface radius R</span>
              <span className="rounded-full bg-cloud px-2.5 py-0.5 font-extrabold text-ink dark:bg-white/10 dark:text-cream">
                {radius.toFixed(2)} m
              </span>
            </span>
            <input
              type="range"
              className="volt-range mt-2 w-full"
              min={RADIUS_RANGE.min}
              max={RADIUS_RANGE.max}
              step={RADIUS_RANGE.step}
              value={radius}
              aria-label="Surface radius R"
              onChange={(event) => setRadius(snapRadius(Number(event.target.value)))}
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setChargeX(CX)}
              className="rounded-2xl border-2 border-ink/15 bg-white px-3 py-2 text-sm font-extrabold transition hover:border-ink/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:border-white/15 dark:bg-ink-soft dark:hover:border-white/35"
            >
              Place inside
            </button>
            <button
              type="button"
              onClick={() => setChargeX(OUTSIDE_X)}
              className="rounded-2xl border-2 border-ink/15 bg-white px-3 py-2 text-sm font-extrabold transition hover:border-ink/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:border-white/15 dark:bg-ink-soft dark:hover:border-white/35"
            >
              Place outside
            </button>
            <button
              type="button"
              onClick={() => setQ((value) => (value === 0 ? 2 : -value))}
              className="rounded-2xl border-2 border-ink/15 bg-white px-3 py-2 text-sm font-extrabold transition hover:border-ink/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:border-white/15 dark:bg-ink-soft dark:hover:border-white/35"
            >
              Flip sign
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-ink/40">
        <div className="text-sm font-bold text-ink/60 dark:text-cream/60">
          {enclosed ? "Φ = q_enc / ε₀" : "No charge enclosed → Φ = 0"}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold text-ink", flux < -0.05 ? "bg-coral" : "bg-volt")}>
            Φ = {flux.toFixed(1)} N m²/C
          </span>
          <span className="rounded-full bg-ink/5 px-3 py-1 text-sm font-extrabold dark:bg-white/10">
            q_enc = {enclosed ? chargeCopy : "0"}
          </span>
        </div>
      </div>
    </div>
  );
}
