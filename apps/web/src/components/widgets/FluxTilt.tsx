import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { FluxTiltWidget, WidgetProps } from "./types";

const VIEW_W = 360;
const VIEW_H = 210;
const CX = VIEW_W / 2;
const CY = 104;
const SURFACE_HALF = 54;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function FluxTilt({ widget, onChange }: WidgetProps<FluxTiltWidget>) {
  const config = widget.config ?? {};
  const E = config.E ?? 100;
  const A = config.A ?? 2;
  const target = config.targetFlux ?? 100;
  const tolerance = config.tolerance ?? 0.02;

  const [angle, setAngle] = useState(() => clamp(Math.round(config.initialAngle ?? 20), 0, 90));
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const maxFlux = E * A;
  const flux = maxFlux * Math.cos((angle * Math.PI) / 180);
  const solved = Math.abs(flux - target) <= Math.max(tolerance * maxFlux, 0.5);

  useEffect(() => {
    onChange({ flux, angle, solved: solved ? 1 : 0, E, A });
  }, [flux, angle, solved, E, A, onChange]);

  const rad = (angle * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = Math.cos(rad);
  const p1 = { x: CX - SURFACE_HALF * dx, y: CY - SURFACE_HALF * dy };
  const p2 = { x: CX + SURFACE_HALF * dx, y: CY + SURFACE_HALF * dy };
  const normal = { x: Math.cos(rad), y: Math.sin(rad) };

  const angleFromClient = (clientX: number, clientY: number): number => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return angle;
    const svgX = ((clientX - rect.left) / rect.width) * VIEW_W;
    const svgY = ((clientY - rect.top) / rect.height) * VIEW_H;
    const raw = (Math.atan2(svgX - CX, CY - svgY) * 180) / Math.PI;
    return Math.round(clamp(Number.isFinite(raw) ? raw : 0, 0, 90));
  };

  const startDrag = (event: React.PointerEvent<SVGGElement>) => {
    event.preventDefault();
    try {
      svgRef.current?.setPointerCapture(event.pointerId);
    } catch {
      // best effort
    }
    setDragging(true);
    setAngle(angleFromClient(event.clientX, event.clientY));
  };

  const moveDrag = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    setAngle(angleFromClient(event.clientX, event.clientY));
  };

  const endDrag = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    try {
      svgRef.current?.releasePointerCapture(event.pointerId);
    } catch {
      // may already be released
    }
    setDragging(false);
  };

  const targetPct = maxFlux > 0 ? clamp((target / maxFlux) * 100, 0, 100) : 0;
  const fluxPct = maxFlux > 0 ? clamp((flux / maxFlux) * 100, 0, 100) : 0;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label={`Uniform field ${E} newtons per coulomb through a surface of area ${A} square metres, tilted ${angle} degrees. Flux ${flux.toFixed(
            1,
          )} newton metre squared per coulomb.`}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {/* Field */}
          {[40, 72, 104, 136, 168].map((y) => (
            <g key={y} opacity="0.45">
              <line x1={16} y1={y} x2={336} y2={y} className="stroke-sky" strokeWidth="2" />
              <path d={`M336 ${y - 4} L344 ${y} L336 ${y + 4} Z`} fill="#4da8ff" />
            </g>
          ))}
          <text x={16} y={30} className="fill-sky text-[11px] font-extrabold">
            E = {E} N/C
          </text>

          {/* Angle arc */}
          <path
            d={`M ${CX + 40} ${CY} A 40 40 0 0 1 ${CX + 40 * Math.cos(rad)} ${CY + 40 * Math.sin(rad)}`}
            fill="none"
            stroke="#f4b400"
            strokeWidth="2.5"
          />
          <text x={CX + 52} y={CY + 16} className="fill-ink/60 text-[11px] font-bold dark:fill-white/60">
            θ = {angle}°
          </text>

          {/* Surface */}
          <g
            onPointerDown={startDrag}
            className="cursor-grab active:cursor-grabbing"
            role="slider"
            aria-label="Surface tilt"
            aria-valuemin={0}
            aria-valuemax={90}
            aria-valuenow={angle}
            aria-valuetext={`${angle} degrees from perpendicular`}
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
                event.preventDefault();
                setAngle((a) => clamp(a - 1, 0, 90));
              }
              if (event.key === "ArrowRight" || event.key === "ArrowUp") {
                event.preventDefault();
                setAngle((a) => clamp(a + 1, 0, 90));
              }
            }}
          >
            <rect x={CX - 70} y={CY - 70} width={140} height={140} fill="transparent" />
            <line
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke="#0e1b2c"
              strokeWidth="8"
              strokeLinecap="round"
              className="dark:stroke-cream"
            />
            <line
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke="#ffd23f"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {solved ? (
              <g>
                <circle cx={CX} cy={CY} r="7" fill="#5ed6a4" />
              </g>
            ) : null}
            {/* Normal */}
            <line
              x1={CX}
              y1={CY}
              x2={CX + 58 * normal.x}
              y2={CY + 58 * normal.y}
              stroke="#f4b400"
              strokeWidth="2.5"
              strokeDasharray="4 3"
            />
            <circle cx={CX} cy={CY} r="4.5" fill="#0e1b2c" className="dark:fill-cream" />
          </g>
        </svg>
      </div>

      <div className="rounded-2xl border-2 border-ink/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-ink/40">
        <div className="flex items-center justify-between gap-2 text-sm font-bold">
          <span className="text-ink/55 dark:text-cream/55">Flux Φ</span>
          <span
            className={cn(
              "whitespace-nowrap rounded-full px-3 py-1 text-sm font-extrabold tabular-nums",
              solved ? "bg-mint/30 text-ink" : "bg-volt text-ink",
            )}
          >
            {flux.toFixed(0)} N m²/C
          </span>
        </div>
        <div className="relative mt-3 h-3 overflow-hidden rounded-full bg-ink/10 dark:bg-white/10">
          <div className="h-full rounded-full bg-volt-deep transition-[width] duration-100" style={{ width: `${fluxPct}%` }} />
          <div className="absolute top-[-2px] h-[16px] w-[2px] bg-coral" style={{ left: `${targetPct}%` }} />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] font-bold text-ink/50 dark:text-cream/50">
          <span>0</span>
          <span className="text-coral">target {target}</span>
          <span>{maxFlux.toFixed(0)}</span>
        </div>
      </div>

      <label className="block rounded-2xl border-2 border-ink/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-ink/40">
        <span className="flex items-center justify-between gap-2 text-sm font-bold">
          <span>Surface tilt θ</span>
          <span className="rounded-full bg-cloud px-2.5 py-0.5 font-extrabold text-ink dark:bg-white/10 dark:text-cream">
            {angle}°
          </span>
        </span>
        <input
          type="range"
          className="volt-range mt-2 w-full"
          min={0}
          max={90}
          step={1}
          value={angle}
          aria-label="Surface tilt"
          onChange={(event) => setAngle(Number(event.target.value))}
        />
      </label>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        {solved
          ? `Matched: Φ = EA cos θ = ${E} × ${A} × cos ${angle}° = ${flux.toFixed(0)}.`
          : "Rotate the surface until the flux matches the target."}
      </p>
    </div>
  );
}
