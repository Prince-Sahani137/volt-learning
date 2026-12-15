import { useEffect, useState } from "react";
import type { VectorAdderWidget, WidgetProps } from "./types";

const ORIGIN_X = 170;
const ORIGIN_Y = 172;
const LENGTH = 80;

function Arrow({
  x1,
  y1,
  x2,
  y2,
  color,
  width = 5,
  opacity = 1,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width?: number;
  opacity?: number;
}) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 11;
  const baseX = x2 - head * Math.cos(angle);
  const baseY = y2 - head * Math.sin(angle);
  const perpX = -Math.sin(angle) * 5.5;
  const perpY = Math.cos(angle) * 5.5;
  return (
    <g opacity={opacity}>
      <line
        x1={x1}
        y1={y1}
        x2={baseX}
        y2={baseY}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
      />
      <polygon
        points={`${x2},${y2} ${baseX + perpX},${baseY + perpY} ${baseX - perpX},${baseY - perpY}`}
        fill={color}
      />
    </g>
  );
}

export function VectorAdder({ widget, onChange }: WidgetProps<VectorAdderWidget>) {
  const [angle, setAngle] = useState(widget.config?.initialAngle ?? 90);
  const rad = (angle * Math.PI) / 180;
  const resultant = Math.max(0, 2 * Math.cos(rad / 2));

  const ax = ORIGIN_X + LENGTH;
  const ay = ORIGIN_Y;
  const bx = ORIGIN_X + LENGTH * Math.cos(rad);
  const by = ORIGIN_Y - LENGTH * Math.sin(rad);
  const rx = ORIGIN_X + LENGTH * (1 + Math.cos(rad));
  const ry = ORIGIN_Y - LENGTH * Math.sin(rad);

  useEffect(() => {
    onChange({ resultant, angle });
  }, [resultant, angle, onChange]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1.15fr_1fr] sm:items-center">
        <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
          <svg viewBox="0 0 340 210" className="h-auto w-full" role="img" aria-label={`Two unit vectors at ${angle} degrees, resultant ${resultant.toFixed(2)} units`}>
            <line
              x1="26"
              y1={ORIGIN_Y}
              x2="316"
              y2={ORIGIN_Y}
              className="stroke-ink/15 dark:stroke-white/15"
              strokeWidth="1.5"
              strokeDasharray="4 5"
            />
            <line
              x1={ORIGIN_X}
              y1="22"
              x2={ORIGIN_X}
              y2="198"
              className="stroke-ink/15 dark:stroke-white/15"
              strokeWidth="1.5"
              strokeDasharray="4 5"
            />
            <Arrow x1={ORIGIN_X} y1={ORIGIN_Y} x2={bx} y2={by} color="#ff6b5e" width={6} />
            <Arrow x1={ORIGIN_X} y1={ORIGIN_Y} x2={ax} y2={ay} color="#4da8ff" width={6} />
            <Arrow x1={ORIGIN_X} y1={ORIGIN_Y} x2={rx} y2={ry} color="#f4b400" width={7} />
            <circle cx={ORIGIN_X} cy={ORIGIN_Y} r="4" fill="#0e1b2c" />
            <text x={ax - 6} y={ay + 22} className="fill-sky text-[12px] font-extrabold">
              A = 1
            </text>
            <text
              x={Math.min(300, Math.max(40, bx + (angle < 90 ? -34 : 8)))}
              y={Math.max(18, by - 8)}
              className="fill-coral text-[12px] font-extrabold"
            >
              B = 1
            </text>
            {resultant > 0.15 ? (
              <text
                x={Math.min(312, Math.max(30, rx + (angle < 70 ? -10 : -20)))}
                y={Math.min(200, Math.max(30, ry - 12))}
                className="fill-volt-deep text-[12px] font-extrabold"
              >
                R = {resultant.toFixed(2)}
              </text>
            ) : null}
          </svg>
        </div>

        <div className="space-y-3">
          <label className="block rounded-2xl border-2 border-ink/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-ink/40">
            <span className="flex items-center justify-between gap-2 text-sm font-bold">
              <span>Angle between the vectors</span>
              <span className="rounded-full bg-cloud px-2.5 py-0.5 font-extrabold text-ink dark:bg-white/10 dark:text-cream">
                {angle}°
              </span>
            </span>
            <input
              type="range"
              className="volt-range mt-2 w-full"
              min={0}
              max={180}
              step={1}
              value={angle}
              aria-label="Angle between the vectors"
              onChange={(event) => setAngle(Number(event.target.value))}
            />
            <span className="mt-1 flex justify-between text-[11px] font-bold text-ink/45 dark:text-cream/45">
              <span>0° lined up</span>
              <span>180° opposite</span>
            </span>
          </label>

          <div className="rounded-2xl border-2 border-ink/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-ink/40">
            <div className="text-sm font-bold text-ink/60 dark:text-cream/60">Resultant magnitude</div>
            <div className="mt-1 flex items-center gap-2">
              <span className="rounded-full bg-volt px-3 py-1 text-lg font-extrabold text-ink">
                {resultant.toFixed(2)} units
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-3 text-xs font-bold text-ink/55 dark:text-cream/55">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-sky" /> A
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-coral" /> B
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-volt-deep" /> Resultant
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
