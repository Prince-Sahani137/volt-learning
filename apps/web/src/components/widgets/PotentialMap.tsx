import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { PotentialMapWidget, WidgetProps } from "./types";

const K = 9e9;
const W = 360;
const H = 210;
const PAD = 18;
const X_MIN = -2.9;
const X_MAX = 2.9;
const Y_MIN = -1.5;
const Y_MAX = 1.5;
const MIN_R = 0.08;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function toPx(x: number, y: number): { px: number; py: number } {
  return {
    px: PAD + ((x - X_MIN) / (X_MAX - X_MIN)) * (W - PAD * 2),
    py: PAD + ((Y_MAX - y) / (Y_MAX - Y_MIN)) * (H - PAD * 2),
  };
}

function formatVolts(volts: number): string {
  const abs = Math.abs(volts);
  if (abs >= 1e6) return `${(volts / 1e6).toFixed(2)} MV`;
  if (abs >= 1e3) return `${Math.round(volts / 1e3).toLocaleString("en-IN")} kV`;
  return `${Math.round(volts)} V`;
}

function potential(
  q1: number,
  q2: number,
  q1x: number,
  q2x: number,
  x: number,
  y: number,
): { V: number; r: number } {
  const r1 = Math.max(Math.hypot(x - q1x, y), MIN_R);
  const r2 = q2 === 0 ? Infinity : Math.max(Math.hypot(x - q2x, y), MIN_R);
  const V = (K * q1 * 1e-6) / r1 + (q2 === 0 ? 0 : (K * q2 * 1e-6) / r2);
  return { V, r: r1 };
}

export function PotentialMap({ widget, onChange }: WidgetProps<PotentialMapWidget>) {
  const config = widget.config ?? {};
  const q1 = config.q1 ?? 2;
  const q2 = config.q2 ?? 0;
  const separation = config.separation ?? 2;
  const tolerance = config.tolerance ?? 200;
  const showEquipotentials = config.showEquipotentials ?? true;
  const targetV = config.targetV;
  const hasDipole = q2 !== 0;
  const q2x = hasDipole ? separation / 2 : 0;
  const q1x = hasDipole ? -separation / 2 : 0;

  const [x, setX] = useState(() => clamp(config.initialX ?? 0.8, X_MIN + 0.1, X_MAX - 0.1));
  const [y, setY] = useState(() => clamp(config.initialY ?? 0, Y_MIN + 0.1, Y_MAX - 0.1));
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const { V, r } = potential(q1, q2, q1x, q2x, x, y);
  const solved = targetV != null && Math.abs(V - targetV) <= tolerance;

  useEffect(() => {
    onChange({ x, y, V, r, solved: solved ? 1 : 0 });
  }, [x, y, V, r, solved, onChange]);

  const pointFromClient = (clientX: number, clientY: number): { x: number; y: number } => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return { x, y };
    const svgX = ((clientX - rect.left) / rect.width) * W;
    const svgY = ((clientY - rect.top) / rect.height) * H;
    const nextX = X_MIN + ((svgX - PAD) / (W - PAD * 2)) * (X_MAX - X_MIN);
    const nextY = Y_MAX - ((svgY - PAD) / (H - PAD * 2)) * (Y_MAX - Y_MIN);
    // Snap to a gentle grid, and make the symmetry line easy to land on.
    const snap = (value: number, min: number, max: number) => {
      const bounded = clamp(value, min, max);
      if (Math.abs(bounded) < 0.08) return 0;
      return Math.round(bounded * 20) / 20;
    };
    return { x: snap(nextX, X_MIN, X_MAX), y: snap(nextY, Y_MIN, Y_MAX) };
  };

  const startDrag = (event: React.PointerEvent<SVGGElement>) => {
    event.preventDefault();
    try {
      svgRef.current?.setPointerCapture(event.pointerId);
    } catch {
      // best effort
    }
    setDragging(true);
    const next = pointFromClient(event.clientX, event.clientY);
    setX(next.x);
    setY(next.y);
  };

  const moveDrag = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    const next = pointFromClient(event.clientX, event.clientY);
    setX(next.x);
    setY(next.y);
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

  const probe = toPx(x, y);
  const source1 = toPx(q1x, 0);
  const source2 = hasDipole ? toPx(q2x, 0) : null;
  const levels = [3000, 6000, 9000, 12000];
  const rings = !hasDipole && showEquipotentials ? levels : [];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label={`Electric potential map. The probe sits ${r.toFixed(2)} metres from the charge, where the potential is ${formatVolts(V)}.`}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <defs>
            <pattern id="potential-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M24 0H0V24" fill="none" className="stroke-ink/10 dark:stroke-white/10" strokeWidth="1" />
            </pattern>
            <clipPath id="potential-plot">
              <rect x={PAD} y={PAD} width={W - PAD * 2} height={H - PAD * 2} rx="14" />
            </clipPath>
          </defs>
          <rect x={PAD} y={PAD} width={W - PAD * 2} height={H - PAD * 2} rx="14" fill="url(#potential-grid)" />

          <g clipPath="url(#potential-plot)">
            {rings.map((level) => {
              const radius = (K * Math.abs(q1) * 1e-6) / level;
              if (radius > 3.4) return null;
              const { px, py } = toPx(0, 0);
              const edge = toPx(radius, 0);
              const rpx = edge.px - px;
              return (
                <g key={level}>
                  <circle
                    cx={px}
                    cy={py}
                    r={rpx}
                    fill="none"
                    stroke={q1 >= 0 ? "#f4b400" : "#4da8ff"}
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                    opacity="0.65"
                  />
                  <text
                    x={px + rpx * 0.72}
                    y={py - rpx * 0.72}
                    className="fill-ink/45 text-[9px] font-bold dark:fill-white/45"
                    textAnchor="middle"
                  >
                    {q1 >= 0 ? "" : "−"}
                    {formatVolts(level)}
                  </text>
                </g>
              );
            })}
          </g>

          {hasDipole && q1 + q2 === 0 ? (
            <g>
              <line x1={toPx(0, 0).px} y1={PAD} x2={toPx(0, 0).px} y2={H - PAD} stroke="#5ed6a4" strokeWidth="2" strokeDasharray="6 5" />
              <text x={toPx(0, 0).px + 6} y={H - PAD - 6} className="fill-mint text-[10px] font-extrabold" style={{ fill: "#369e74" }}>
                V = 0
              </text>
            </g>
          ) : null}

          <Charge x={source1.px} y={source1.py} q={q1} />
          {source2 ? <Charge x={source2.px} y={source2.py} q={q2} /> : null}

          <g
            onPointerDown={startDrag}
            className="cursor-grab active:cursor-grabbing"
            role="slider"
            aria-label="Probe position"
            aria-valuemin={-100}
            aria-valuemax={100}
            aria-valuenow={Math.round(V)}
            aria-valuetext={`${x.toFixed(2)} metres right, ${y.toFixed(2)} metres up. Potential ${formatVolts(V)}.`}
            tabIndex={0}
            onKeyDown={(event) => {
              const step = event.shiftKey ? 0.01 : 0.05;
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                setX((v) => clamp(Number((v - step).toFixed(2)), X_MIN, X_MAX));
              }
              if (event.key === "ArrowRight") {
                event.preventDefault();
                setX((v) => clamp(Number((v + step).toFixed(2)), X_MIN, X_MAX));
              }
              if (event.key === "ArrowUp") {
                event.preventDefault();
                setY((v) => clamp(Number((v + step).toFixed(2)), Y_MIN, Y_MAX));
              }
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setY((v) => clamp(Number((v - step).toFixed(2)), Y_MIN, Y_MAX));
              }
            }}
          >
            <rect x={probe.px - 22} y={probe.py - 22} width={44} height={44} fill="transparent" />
            <line x1={probe.px} y1={PAD} x2={probe.px} y2={H - PAD} className="stroke-ink/15 dark:stroke-white/20" strokeWidth="1" strokeDasharray="3 3" />
            <line x1={PAD} y1={probe.py} x2={W - PAD} y2={probe.py} className="stroke-ink/15 dark:stroke-white/20" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx={probe.px} cy={probe.py} r="10" fill="#ffd23f" stroke="#0e1b2c" strokeWidth="2.5" />
            <circle cx={probe.px} cy={probe.py} r="3" fill="#0e1b2c" />
          </g>

          <text x={probe.px} y={probe.py - 16} textAnchor="middle" className="fill-ink text-[11px] font-extrabold dark:fill-cream">
            {formatVolts(V)}
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">
          {targetV != null ? `Target: ${formatVolts(targetV)}` : "Potential at the probe"}
        </span>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-sm font-extrabold tabular-nums",
            solved ? "bg-mint/30 text-ink" : "bg-volt text-ink",
          )}
        >
          {formatVolts(V)}
        </span>
      </div>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        {solved
          ? `This point is at the target potential. V is a scalar, so it can be positive, negative or zero.`
          : "Drag the probe (or use the arrow keys) to change the potential at that point."}
      </p>
    </div>
  );
}

function Charge({ x, y, q }: { x: number; y: number; q: number }) {
  const positive = q >= 0;
  return (
    <g>
      <circle cx={x} cy={y} r="16" fill={positive ? "#f4b400" : "#4da8ff"} stroke="#0e1b2c" strokeWidth="2.5" />
      <text x={x} y={y + 4.5} textAnchor="middle" className="fill-ink text-[13px] font-black">
        {positive ? "+" : "−"}
      </text>
      <text x={x} y={y + 32} textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        {q > 0 ? "+" : ""}
        {q} µC
      </text>
    </g>
  );
}
