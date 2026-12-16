import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { lenzEffect, type MagnetMotion, type MagnetPole } from "@/lib/induction";
import type { LenzLabWidget, WidgetProps } from "./types";

const W = 360;
const H = 236;

export function LenzLab({ widget, onChange }: WidgetProps<LenzLabWidget>) {
  const config = widget.config ?? {};
  const [pole, setPole] = useState<MagnetPole>(config.initialPole ?? "N");
  const [motion, setMotion] = useState<MagnetMotion>(config.initialMotion ?? "stationary");
  const [speed, setSpeed] = useState(config.initialSpeed ?? 1);

  const result = lenzEffect(pole, motion, speed);
  const targetFace = config.targetFace;
  const solved = targetFace != null && motion !== "stationary" && result.currentPercent > 0 && (targetFace === "north") === result.faceNorth;

  useEffect(() => {
    onChange({
      faceNorth: result.faceNorth ? 1 : 0,
      repel: result.repel ? 1 : 0,
      current: result.currentPercent,
      motion: motion === "towards" ? 1 : motion === "away" ? -1 : 0,
      pole: pole === "N" ? 1 : -1,
      solved: solved ? 1 : 0,
    });
  }, [result, motion, pole, solved, onChange]);

  const magnetX = motion === "towards" ? 118 : motion === "away" ? 66 : 92;
  const arrowStart = motion === "towards" ? magnetX + 58 : magnetX - 40;
  const arrowLen = 14 + speed * 14;
  const arrowEnd = motion === "towards" ? arrowStart + arrowLen : arrowStart - arrowLen;
  const faceX = 250;
  const pulseOpacity = 0.15 + (result.currentPercent / 100) * 0.85;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Magnet ${pole} pole facing a coil, motion ${motion}. Near face of the coil is ${result.faceNorth ? "north" : "south"} and ${result.repel ? "repels" : "attracts"} the magnet. Induced current ${result.currentPercent.toFixed(0)} percent.`}
        >
          <defs>
            <marker id="lenz-motion-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#f4b400" />
            </marker>
          </defs>
          <rect x="8" y="8" width={W - 16} height={H - 16} rx="12" className="fill-white/40 dark:fill-white/5" />

          {/* Coil */}
          <g fill="none" stroke="#e0a100" strokeWidth="2.5">
            {[254, 266, 278, 290].map((x) => (
              <ellipse key={x} cx={x} cy="112" rx="9" ry="44" />
            ))}
          </g>
          {/* Near-face polarity disc */}
          <circle cx={faceX} cy="112" r="14" fill="#ffd23f" opacity={pulseOpacity} />
          <text x={faceX} y="118" textAnchor="middle" className="fill-ink text-[15px] font-black">
            {motion === "stationary" || result.currentPercent === 0 ? "—" : result.faceNorth ? "N" : "S"}
          </text>
          <text x="272" y="56" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
            near face
          </text>

          {/* Magnet */}
          <g>
            <rect x={magnetX} y="94" width="36" height="36" rx="4" fill={pole === "N" ? "#ff6b5e" : "#4da8ff"} />
            <rect x={magnetX + (pole === "N" ? -36 : 36)} y="94" width="36" height="36" rx="4" fill={pole === "N" ? "#4da8ff" : "#ff6b5e"} />
            <text
              x={magnetX + (pole === "N" ? 18 : -18)}
              y="117"
              textAnchor="middle"
              className="fill-white text-[14px] font-black"
            >
              {pole}
            </text>
            <text
              x={magnetX + (pole === "N" ? -18 : 18)}
              y="117"
              textAnchor="middle"
              className="fill-white text-[14px] font-black"
            >
              {pole === "N" ? "S" : "N"}
            </text>
          </g>

          {/* Motion arrow */}
          {motion !== "stationary" && (
            <g>
              <line
                x1={arrowStart}
                y1="66"
                x2={arrowEnd}
                y2="66"
                stroke="#f4b400"
                strokeWidth="3"
                strokeLinecap="round"
                markerEnd="url(#lenz-motion-arrow)"
              />
              <text x={arrowStart} y="54" textAnchor="middle" className="fill-ink text-[10px] font-extrabold dark:fill-cream">
                v = {speed.toFixed(1)} m/s
              </text>
            </g>
          )}

          <text x={W / 2} y="182" textAnchor="middle" className="fill-ink text-[11px] font-extrabold dark:fill-cream">
            {motion === "stationary"
              ? "No motion → no change in flux → no induced current"
              : `${result.repel ? "Repels" : "Attracts"} the magnet · induced current ${result.currentPercent.toFixed(0)}%`}
          </text>
          <text x={W / 2} y={H - 14} textAnchor="middle" className="fill-ink/55 text-[10px] font-bold dark:fill-white/55">
            Lenz's law: the induced effect always opposes the change causing it.
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">
          {targetFace != null ? `Target: near face must be a ${targetFace} pole` : "Predict the near-face polarity"}
        </span>
        <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold tabular-nums", solved ? "bg-mint/30 text-ink" : "bg-volt text-ink")}>
          {solved ? "Target hit" : targetFace != null ? "Not yet" : result.faceNorth ? "Near face N" : "Near face S"}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="flex gap-2" role="group" aria-label="Magnet pole facing coil">
          {(["N", "S"] as MagnetPole[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setPole(option)}
              aria-pressed={pole === option}
              className={cn(
                "flex-1 rounded-2xl border-2 px-3 py-2 text-sm font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50",
                pole === option
                  ? "border-ink bg-ink text-volt dark:border-volt dark:bg-volt dark:text-ink"
                  : "border-ink/15 bg-white hover:border-ink/35 dark:border-white/15 dark:bg-ink/40 dark:hover:border-white/35",
              )}
            >
              {option} faces coil
            </button>
          ))}
        </div>
        <div className="flex gap-2" role="group" aria-label="Magnet motion">
          {(["towards", "stationary", "away"] as MagnetMotion[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setMotion(option)}
              aria-pressed={motion === option}
              className={cn(
                "flex-1 rounded-2xl border-2 px-2 py-2 text-xs font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50",
                motion === option
                  ? "border-ink bg-ink text-volt dark:border-volt dark:bg-volt dark:text-ink"
                  : "border-ink/15 bg-white hover:border-ink/35 dark:border-white/15 dark:bg-ink/40 dark:hover:border-white/35",
              )}
            >
              {option === "towards" ? "Towards" : option === "away" ? "Away" : "Still"}
            </button>
          ))}
        </div>
      </div>

      <label className="block rounded-2xl border-2 border-ink/10 bg-white px-3 py-2 dark:border-white/10 dark:bg-ink/40">
        <span className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold">Speed</span>
          <span className="rounded-full bg-cloud px-2 py-0.5 text-xs font-extrabold tabular-nums text-ink dark:bg-white/10 dark:text-cream">
            {speed.toFixed(1)} m/s
          </span>
        </span>
        <input
          type="range"
          className="volt-range mt-1.5 w-full"
          min={0}
          max={2}
          step={0.1}
          value={speed}
          aria-label="Speed"
          onChange={(event) => setSpeed(Number(event.target.value))}
        />
      </label>
    </div>
  );
}
