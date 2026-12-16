import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { formatForce, type NullPointWidget, type WidgetProps } from "./types";

const K = 9e9;
const VIEW_W = 360;
const VIEW_H = 190;
const AXIS_Y = 92;
const LEFT_X = 44;
const RIGHT_X = 316;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Force in newtons on a +1 µC probe, positive to the right. Charges in µC. */
function netForce(q1: number, q2: number, L: number, x: number): { net: number; left: number; right: number } {
  const leftMag = (K * Math.abs(q1) * 1e-12) / (x * x);
  const rightMag = (K * Math.abs(q2) * 1e-12) / ((L - x) * (L - x));
  const leftSign = q1 >= 0 ? 1 : -1; // repels a positive probe to the right
  const rightSign = q2 >= 0 ? -1 : 1; // repels a positive probe to the left
  return {
    net: leftSign * leftMag + rightSign * rightMag,
    left: leftMag,
    right: rightMag,
  };
}

export function NullPoint({ widget, onChange }: WidgetProps<NullPointWidget>) {
  const config = widget.config ?? {};
  const q1 = config.q1 ?? 4;
  const q2 = config.q2 ?? 1;
  const L = config.separation ?? 3;
  const tolerance = config.tolerance ?? 0.01;

  const [x, setX] = useState(() => clamp(config.initialX ?? L * 0.35, L * 0.04, L * 0.96));
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const forces = netForce(q1, q2, L, x);
  const bigger = Math.max(forces.left, forces.right);
  const solved = bigger > 0 && Math.abs(forces.left - forces.right) / bigger <= tolerance;

  useEffect(() => {
    onChange({ x, netForce: forces.net, leftForce: forces.left, rightForce: forces.right, solved: solved ? 1 : 0 });
  }, [x, forces.net, forces.left, forces.right, solved, onChange]);

  const toPx = (metres: number): number => LEFT_X + (metres / L) * (RIGHT_X - LEFT_X);
  const probeX = toPx(x);

  const xFromClient = (clientX: number): number => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return x;
    const svgX = ((clientX - rect.left) / rect.width) * VIEW_W;
    const raw = ((svgX - LEFT_X) / (RIGHT_X - LEFT_X)) * L;
    return Number(clamp(raw, L * 0.04, L * 0.96).toFixed(3));
  };

  const startDrag = (event: React.PointerEvent<SVGGElement>) => {
    event.preventDefault();
    try {
      svgRef.current?.setPointerCapture(event.pointerId);
    } catch {
      // best effort
    }
    setDragging(true);
    setX(xFromClient(event.clientX));
  };

  const moveDrag = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    setX(xFromClient(event.clientX));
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

  const arrow = (mag: number, dir: -1 | 1, key: string) => {
    const len = 5 + (bigger > 0 ? Math.min(mag / bigger, 1) : 0) * 26;
    const x1 = probeX;
    const x2 = probeX + dir * len;
    return (
      <g key={key} opacity="0.8">
        <line x1={x1} y1={AXIS_Y - 22} x2={x2} y2={AXIS_Y - 22} className="stroke-ink dark:stroke-cream" strokeWidth="2.5" strokeLinecap="round" />
        <path d={`M${x2} ${AXIS_Y - 26.5} L${x2 + dir * 6} ${AXIS_Y - 22} L${x2} ${AXIS_Y - 17.5} Z`} className="fill-ink dark:fill-cream" />
      </g>
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label={`A test charge sits ${x.toFixed(2)} metres from the left charge. Net force ${formatForce(
            Math.abs(forces.net),
          )} to the ${forces.net >= 0 ? "right" : "left"}.`}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <line x1={LEFT_X} y1={AXIS_Y} x2={RIGHT_X} y2={AXIS_Y} className="stroke-ink/30 dark:stroke-white/30" strokeWidth="3" />

          <Charge x={LEFT_X} y={AXIS_Y} q={q1} side="left" />
          <Charge x={RIGHT_X} y={AXIS_Y} q={q2} side="right" />

          {/* Probe */}
          <g
            onPointerDown={startDrag}
            className="cursor-grab active:cursor-grabbing"
            role="slider"
            aria-label="Probe position"
            aria-valuemin={Number((L * 0.04).toFixed(2))}
            aria-valuemax={Number((L * 0.96).toFixed(2))}
            aria-valuenow={Number(x.toFixed(2))}
            aria-valuetext={`${x.toFixed(2)} metres from the left charge`}
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                setX((v) => clamp(Number((v - 0.05).toFixed(2)), L * 0.04, L * 0.96));
              }
              if (event.key === "ArrowRight") {
                event.preventDefault();
                setX((v) => clamp(Number((v + 0.05).toFixed(2)), L * 0.04, L * 0.96));
              }
            }}
          >
            <rect x={probeX - 26} y={AXIS_Y - 46} width={52} height={64} fill="transparent" />
            {arrow(forces.left, 1, "from-left")}
            {arrow(forces.right, -1, "from-right")}
            <line x1={probeX} y1={AXIS_Y - 38} x2={probeX} y2={AXIS_Y + 12} stroke="#0e1b2c" strokeWidth="2" strokeDasharray="3 3" opacity="0.35" />
            <circle cx={probeX} cy={AXIS_Y} r="11" fill="#ffd23f" stroke="#0e1b2c" strokeWidth="2.5" />
            <text x={probeX} y={AXIS_Y + 4} textAnchor="middle" className="fill-ink text-[11px] font-black">
              +
            </text>
            <text x={probeX} y={AXIS_Y + 26} textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
              probe
            </text>
          </g>

          <text x={LEFT_X} y={AXIS_Y + 50} textAnchor="middle" className="fill-ink/55 text-[10px] font-bold dark:fill-white/55">
            x = 0
          </text>
          <text x={RIGHT_X} y={AXIS_Y + 50} textAnchor="middle" className="fill-ink/55 text-[10px] font-bold dark:fill-white/55">
            x = {L} m
          </text>

          {solved ? (
            <>
              <rect x={probeX - 44} y={AXIS_Y - 78} width={88} height={22} rx={11} fill="#5ed6a4" opacity="0.35" />
              <text x={probeX} y={AXIS_Y - 63} textAnchor="middle" className="fill-ink text-[11px] font-extrabold dark:fill-cream">
                net force = 0
              </text>
            </>
          ) : null}
        </svg>
      </div>

      <label className="block rounded-2xl border-2 border-ink/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-ink/40">
        <span className="flex items-center justify-between gap-2 text-sm font-bold">
          <span>Probe position</span>
          <span className="rounded-full bg-cloud px-2.5 py-0.5 font-extrabold text-ink dark:bg-white/10 dark:text-cream">
            {x.toFixed(2)} m
          </span>
        </span>
        <input
          type="range"
          className="volt-range mt-2 w-full"
          min={Number((L * 0.04).toFixed(2))}
          max={Number((L * 0.96).toFixed(2))}
          step={0.01}
          value={x}
          aria-label="Probe position"
          onChange={(event) => setX(Number(event.target.value))}
        />
      </label>

      <div className="grid gap-2 sm:grid-cols-3">
        <Readout label="Push from left charge" value={formatForce(forces.left)} />
        <Readout label="Push from right charge" value={formatForce(forces.right)} />
        <Readout
          label="Net force on probe"
          value={solved ? "0 N" : `${formatForce(Math.abs(forces.net))} → ${forces.net >= 0 ? "right" : "left"}`}
          highlight={solved}
        />
      </div>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        {solved
          ? "The two pushes cancel exactly — this is the null point."
          : "Slide the probe. The net arrow shrinks as the two pushes cancel."}
      </p>
    </div>
  );
}

function Charge({ x, y, q, side }: { x: number; y: number; q: number; side: "left" | "right" }) {
  const positive = q >= 0;
  return (
    <g>
      <circle cx={x} cy={y} r="20" fill={positive ? "#f4b400" : "#4da8ff"} stroke="#0e1b2c" strokeWidth="2.5" />
      <text x={x} y={y + 5} textAnchor="middle" className="fill-ink text-[14px] font-black">
        {positive ? "+" : "−"}
      </text>
      <text
        x={x}
        y={y - 28}
        textAnchor={side === "left" ? "start" : "end"}
        className="fill-ink/60 text-[11px] font-bold dark:fill-white/60"
      >
        {q} µC
      </text>
    </g>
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
      <p className="text-sm font-black">{value}</p>
    </div>
  );
}
