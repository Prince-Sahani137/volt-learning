import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { coulombForce, forcesBalanced } from "@/lib/forceBalance";
import { formatForce, type ForceBalanceWidget, type WidgetProps } from "./types";

const VIEW_W = 380;
const VIEW_H = 240;
const CX = VIEW_W / 2;
const PIVOT_Y = 112;
const BEAM_HALF = 112;
const PAN_DROP = 32;
const ANCHOR_X = CX + BEAM_HALF;
const BASE_Y = 226;
const MIN_GAP = 18;
const MAX_GAP = 62;
const PAN_HALF = 48;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function ForceBalance({ widget, onChange }: WidgetProps<ForceBalanceWidget>) {
  const config = widget.config ?? {};
  const mode = config.mode ?? "distance";
  const left = config.left ?? { q1: 2, q2: 2, r: 1 };
  const rightCharge = config.rightCharge ?? 1;
  const rightR = config.rightR ?? 1;
  const tolerance = config.tolerance ?? 0.02;
  const range =
    config.range ?? (mode === "distance" ? { min: 0.3, max: 3, step: 0.05 } : { min: 0.5, max: 8, step: 0.1 });
  const step = range.step ?? (mode === "distance" ? 0.05 : 0.1);

  const [value, setValue] = useState(() =>
    clamp(config.initial ?? (mode === "distance" ? 2.6 : 2), range.min, range.max),
  );
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const leftForce = coulombForce(left.q1, left.q2, left.r);
  const rightForce =
    mode === "distance" ? coulombForce(rightCharge, rightCharge, value) : coulombForce(value, rightCharge, rightR);
  const rightSep = mode === "distance" ? value : rightR;
  const rightQ = mode === "distance" ? rightCharge : value;

  const bigger = Math.max(leftForce, rightForce);
  const balanced = forcesBalanced(leftForce, rightForce, tolerance);
  const ratio = leftForce + rightForce > 0 ? (rightForce - leftForce) / (leftForce + rightForce) : 0;
  const tilt = clamp(ratio * 12, -12, 12);

  useEffect(() => {
    onChange({
      r: rightSep,
      q: rightQ,
      leftForce,
      rightForce,
      tilt,
      balanced: balanced ? 1 : 0,
    });
  }, [rightSep, rightQ, leftForce, rightForce, tilt, balanced, onChange]);

  const gapFor = (r: number): number => {
    const span = range.max - range.min;
    return MIN_GAP + (span > 0 ? (clamp(r, range.min, range.max) - range.min) / span : 0) * (MAX_GAP - MIN_GAP);
  };

  const leftGap = gapFor(left.r);
  const rightGap = gapFor(rightSep);

  const angle = (tilt * Math.PI) / 180;
  const rightEnd = { x: CX + BEAM_HALF * Math.cos(angle), y: PIVOT_Y + BEAM_HALF * Math.sin(angle) };
  const leftEnd = { x: CX - BEAM_HALF * Math.cos(angle), y: PIVOT_Y - BEAM_HALF * Math.sin(angle) };
  const rightPan = { x: rightEnd.x, y: rightEnd.y + PAN_DROP };
  const leftPan = { x: leftEnd.x, y: leftEnd.y + PAN_DROP };

  const xFromClient = (clientX: number): number => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return rightSep;
    const svgX = ((clientX - rect.left) / rect.width) * VIEW_W;
    const halfGap = Math.abs(svgX - ANCHOR_X);
    const t = clamp((halfGap - MIN_GAP) / (MAX_GAP - MIN_GAP), 0, 1);
    const raw = range.min + t * (range.max - range.min);
    return Number((Math.round(raw / step) * step).toFixed(2));
  };

  const startDrag = (event: React.PointerEvent<SVGGElement>) => {
    if (mode !== "distance") return;
    event.preventDefault();
    try {
      svgRef.current?.setPointerCapture(event.pointerId);
    } catch {
      // capture is best-effort
    }
    setDragging(true);
  };

  const moveDrag = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    setValue(xFromClient(event.clientX));
  };

  const endDrag = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    try {
      svgRef.current?.releasePointerCapture(event.pointerId);
    } catch {
      // capture may already be released
    }
    setDragging(false);
  };

  const arrow = (f: number, x: number, y: number, key: string) => {
    const len = 5 + (bigger > 0 ? f / bigger : 0) * 24;
    return (
      <g key={key} opacity="0.72">
        <line x1={x} y1={y} x2={x} y2={y + len} className="stroke-ink dark:stroke-cream" strokeWidth="2.5" strokeLinecap="round" />
        <path d={`M${x - 4.5} ${y + len} L${x} ${y + len + 6} L${x + 4.5} ${y + len} Z`} className="fill-ink dark:fill-cream" />
      </g>
    );
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label={`Balance: left force ${formatForce(leftForce)}, right force ${formatForce(rightForce)}. ${
            balanced ? "The beam is level." : "The beam is tilted."
          }`}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <rect
            x={CX - 58}
            y={8}
            width={116}
            height={24}
            rx={12}
            className={balanced ? "fill-mint/40" : "fill-ink/10 dark:fill-white/10"}
          />
          <text x={CX} y={24} textAnchor="middle" className="fill-ink text-[12px] font-extrabold dark:fill-cream">
            {balanced ? "✓ Balanced" : "Not level"}
          </text>

          {/* Stand */}
          <line x1={CX} y1={PIVOT_Y} x2={CX} y2={BASE_Y} className="stroke-ink/35 dark:stroke-white/35" strokeWidth="6" strokeLinecap="round" />
          <line x1={CX - 40} y1={BASE_Y} x2={CX + 40} y2={BASE_Y} className="stroke-ink/35 dark:stroke-white/35" strokeWidth="6" strokeLinecap="round" />

          {/* Beam */}
          <line
            x1={leftEnd.x}
            y1={leftEnd.y}
            x2={rightEnd.x}
            y2={rightEnd.y}
            className="stroke-ink dark:stroke-cream"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx={CX} cy={PIVOT_Y} r="5.5" className="fill-ink dark:fill-cream" />

          {/* Left pan */}
          <line x1={leftEnd.x} y1={leftEnd.y} x2={leftPan.x} y2={leftPan.y - 4} className="stroke-ink/45 dark:stroke-white/45" strokeWidth="2" />
          <Pan x={leftPan.x} y={leftPan.y} balanced={balanced} />
          <ChargePair x={leftPan.x} y={leftPan.y} gap={leftGap} q1={left.q1} q2={left.q2} />
          {arrow(leftForce, leftPan.x, leftPan.y + 10, "left-force")}

          {/* Right pan (draggable in distance mode) */}
          <g
            onPointerDown={startDrag}
            className={cn(mode === "distance" && "cursor-grab active:cursor-grabbing")}
            role={mode === "distance" ? "slider" : undefined}
            aria-label={mode === "distance" ? "Right separation" : undefined}
            aria-valuemin={mode === "distance" ? range.min : undefined}
            aria-valuemax={mode === "distance" ? range.max : undefined}
            aria-valuenow={mode === "distance" ? rightSep : undefined}
            aria-valuetext={mode === "distance" ? `${rightSep.toFixed(2)} metres` : undefined}
            tabIndex={mode === "distance" ? 0 : undefined}
            onKeyDown={(event) => {
              if (mode !== "distance") return;
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                setValue((v) => clamp(Number((v - step).toFixed(2)), range.min, range.max));
              }
              if (event.key === "ArrowRight") {
                event.preventDefault();
                setValue((v) => clamp(Number((v + step).toFixed(2)), range.min, range.max));
              }
            }}
          >
            <rect
              x={rightPan.x - PAN_HALF - 6}
              y={rightPan.y - 34}
              width={(PAN_HALF + 6) * 2}
              height={54}
              fill="transparent"
            />
            <line x1={rightEnd.x} y1={rightEnd.y} x2={rightPan.x} y2={rightPan.y - 4} className="stroke-ink/45 dark:stroke-white/45" strokeWidth="2" />
            <Pan x={rightPan.x} y={rightPan.y} balanced={balanced} />
            <ChargePair x={rightPan.x} y={rightPan.y} gap={rightGap} q1={rightQ} q2={rightCharge} />
            {arrow(rightForce, rightPan.x, rightPan.y + 10, "right-force")}
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 text-[11px] font-bold text-ink/55 dark:text-cream/55">
        <span>
          Left: {left.q1} µC + {left.q2} µC at {left.r.toFixed(2)} m
        </span>
        <span>
          Right: {rightQ.toFixed(1)} µC + {rightCharge} µC at {rightSep.toFixed(2)} m
        </span>
      </div>

      <label className="block rounded-2xl border-2 border-ink/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-ink/40">
        <span className="flex items-center justify-between gap-2 text-sm font-bold">
          <span>{mode === "distance" ? "Right separation" : "Right charge"}</span>
          <span className="rounded-full bg-cloud px-2.5 py-0.5 font-extrabold text-ink dark:bg-white/10 dark:text-cream">
            {mode === "distance" ? `${value.toFixed(2)} m` : `${value.toFixed(1)} µC`}
          </span>
        </span>
        <input
          type="range"
          className="volt-range mt-2 w-full"
          min={range.min}
          max={range.max}
          step={step}
          value={value}
          aria-label={mode === "distance" ? "Right separation" : "Right charge"}
          onChange={(event) => setValue(Number(event.target.value))}
        />
      </label>

      <div className="grid gap-2 sm:grid-cols-2">
        <ForceBar label="Left push" value={leftForce} max={bigger} />
        <ForceBar label="Right push" value={rightForce} max={bigger} hidden={!balanced} />
      </div>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        {balanced
          ? `Both sides feel ${formatForce(leftForce)}.`
          : "Match the two pushes — the beam levels when the forces are equal."}
      </p>
    </div>
  );
}

function Pan({ x, y, balanced }: { x: number; y: number; balanced: boolean }) {
  return (
    <rect
      x={x - PAN_HALF}
      y={y - 4}
      width={PAN_HALF * 2}
      height={8}
      rx={4}
      className={cn("stroke-ink/50 dark:stroke-white/50", balanced ? "fill-mint/40" : "fill-volt/45")}
      strokeWidth="2"
    />
  );
}

function ChargePair({ x, y, gap, q1, q2 }: { x: number; y: number; gap: number; q1: number; q2: number }) {
  const cy = y - 14;
  const charges = [
    { q: q1, x: x - gap / 2 },
    { q: q2, x: x + gap / 2 },
  ];
  return (
    <g>
      <line x1={x - gap / 2} y1={cy} x2={x + gap / 2} y2={cy} className="stroke-ink/30 dark:stroke-white/30" strokeWidth="3" />
      {charges.map((charge, index) => (
        <g key={index}>
          <circle
            cx={charge.x}
            cy={cy}
            r="10"
            fill={charge.q >= 0 ? "#f4b400" : "#4da8ff"}
            stroke="#0e1b2c"
            strokeWidth="2"
          />
          <text x={charge.x} y={cy + 4} textAnchor="middle" className="fill-ink text-[12px] font-black">
            {charge.q >= 0 ? "+" : "−"}
          </text>
        </g>
      ))}
    </g>
  );
}

function ForceBar({ label, value, max, hidden = false }: { label: string; value: number; max: number; hidden?: boolean }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="rounded-2xl border-2 border-ink/10 bg-white px-3 py-2 dark:border-white/10 dark:bg-ink/40">
      <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wide text-ink/50 dark:text-cream/50">
        <span>{label}</span>
        <span>{hidden ? "?" : formatForce(value)}</span>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ink/10 dark:bg-white/10">
        <div className="h-full rounded-full bg-volt-deep transition-[width] duration-150" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
