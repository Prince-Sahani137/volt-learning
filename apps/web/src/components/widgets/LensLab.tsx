import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { imageDistance, magnification } from "@/lib/lens";
import type { LensLabWidget, WidgetProps } from "./types";

const W = 360;
const H = 240;
const AXIS = 142;
const LENS_X = 180;
const OBJECT_CM = 3;
const VSCALE = 7;

function formatDistance(cm: number, signed = false): string {
  if (!Number.isFinite(cm)) return "at infinity";
  const value = signed ? cm : Math.abs(cm);
  const sign = signed && value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)} cm`;
}

export function LensLab({ widget, onChange }: WidgetProps<LensLabWidget>) {
  const config = widget.config ?? {};
  const [focal, setFocal] = useState(config.initialF ?? 10);
  const [objectMagnitude, setObjectMagnitude] = useState(config.initialU ?? 30);

  const object = -Math.abs(objectMagnitude);
  const image = Math.abs(objectMagnitude - focal) < 0.05 ? Infinity : imageDistance(object, focal);
  const mag = Number.isFinite(image) ? magnification(image, object) : Infinity;

  const targetMetric = config.targetMetric;
  const targetValue = config.targetValue;
  const tolerance = config.tolerance ?? 0.02;
  const measured = targetMetric === "m" ? mag : image;
  const solved =
    targetValue != null &&
    Number.isFinite(measured) &&
    Math.abs(measured - targetValue) / Math.abs(targetValue) <= tolerance;

  useEffect(() => {
    onChange({ u: object, v: image, f: focal, m: mag, solved: solved ? 1 : 0 });
  }, [object, image, focal, mag, solved, onChange]);

  const scale = Math.min(5.5, Math.max(1.6, 130 / Math.max(objectMagnitude, focal)));
  const xObject = LENS_X - objectMagnitude * scale;
  const xImage = Number.isFinite(image) ? LENS_X + image * scale : null;
  const objectTop = AXIS - OBJECT_CM * VSCALE;
  const imageTop = Number.isFinite(mag) ? AXIS - mag * OBJECT_CM * VSCALE : AXIS;
  const imageRight = image != null && image > 0;
  const targetLabel =
    targetMetric === "m"
      ? `Target: m = ${(targetValue ?? 0).toFixed(2)}`
      : targetMetric === "v"
        ? `Target: v = ${formatDistance(targetValue ?? 0)}`
        : "Lens readout";

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Converging lens of focal length ${focal} centimetres with the object ${objectMagnitude} centimetres away. Image distance ${formatDistance(image, true)}, magnification ${(mag ?? 0).toFixed(2)}.`}
        >
          <defs>
            <clipPath id="lens-plot">
              <rect x="8" y="20" width={W - 16} height={H - 40} rx="12" />
            </clipPath>
          </defs>

          <rect x="8" y="20" width={W - 16} height={H - 40} rx="12" className="fill-white/40 dark:fill-white/5" />

          <g clipPath="url(#lens-plot)">
            {/* Principal axis */}
            <line x1="12" y1={AXIS} x2={W - 12} y2={AXIS} className="stroke-ink/30 dark:stroke-white/30" strokeWidth="1.4" strokeDasharray="4 5" />

            {/* Focal and 2F marks */}
            {[1, 2].map((multiple) => (
              <g key={multiple}>
                <circle cx={LENS_X - focal * scale * multiple} cy={AXIS} r="2.5" className="fill-ink/50 dark:fill-white/50" />
                <circle cx={LENS_X + focal * scale * multiple} cy={AXIS} r="2.5" className="fill-ink/50 dark:fill-white/50" />
                <text x={LENS_X - focal * scale * multiple} y={AXIS + 14} textAnchor="middle" className="fill-ink/45 text-[9px] font-bold dark:fill-white/45">
                  {multiple === 1 ? "F" : "2F"}
                </text>
                <text x={LENS_X + focal * scale * multiple} y={AXIS + 14} textAnchor="middle" className="fill-ink/45 text-[9px] font-bold dark:fill-white/45">
                  {multiple === 1 ? "F′" : "2F′"}
                </text>
              </g>
            ))}

            {/* Rays */}
            <line x1={xObject} y1={objectTop} x2={LENS_X} y2={objectTop} stroke="#4da8ff" strokeWidth="1.6" />
            <line x1={LENS_X} y1={objectTop} x2={W - 10} y2={objectTop + ((W - 10 - LENS_X) / (focal * scale)) * (AXIS - objectTop)} stroke="#4da8ff" strokeWidth="1.6" opacity="0.85" />
            <line x1={xObject} y1={objectTop} x2={W - 10} y2={objectTop + ((W - 10 - xObject) / (LENS_X - xObject)) * (AXIS - objectTop)} stroke="#f4b400" strokeWidth="1.6" opacity="0.9" />

            {/* Lens */}
            <ellipse cx={LENS_X} cy={AXIS} rx="9" ry="62" fill="#ffd23f" fillOpacity="0.22" stroke="#0e1b2c" strokeWidth="3" className="dark:stroke-cream" />
            <line x1={LENS_X} y1={AXIS - 62} x2={LENS_X} y2={AXIS + 62} className="stroke-ink dark:stroke-cream" strokeWidth="1.5" opacity="0.6" />

            {/* Object */}
            <line x1={xObject} y1={AXIS} x2={xObject} y2={objectTop} stroke="#0e1b2c" strokeWidth="4" strokeLinecap="round" className="dark:stroke-cream" />
            <path d={`M${xObject - 5} ${objectTop + 6} L${xObject} ${objectTop} L${xObject + 5} ${objectTop + 6} Z`} className="fill-ink dark:fill-cream" />
            <text x={xObject} y={objectTop - 6} textAnchor="middle" className="fill-ink text-[10px] font-extrabold dark:fill-cream">
              O
            </text>

            {/* Image */}
            {xImage != null && Number.isFinite(mag) ? (
              <g opacity={imageRight ? "1" : "0.85"}>
                <line
                  x1={xImage}
                  y1={AXIS}
                  x2={xImage}
                  y2={imageTop}
                  stroke="#5ed6a4"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={imageRight ? undefined : "5 4"}
                />
                <path d={`M${xImage - 5} ${imageTop + (imageTop < AXIS ? 6 : -6)} L${xImage} ${imageTop} L${xImage + 5} ${imageTop + (imageTop < AXIS ? 6 : -6)} Z`} fill="#5ed6a4" />
                <text x={xImage} y={imageTop + (imageTop < AXIS ? -9 : 30)} textAnchor="middle" className="fill-mint text-[10px] font-extrabold" style={{ fill: "#369e74" }}>
                  I
                </text>
              </g>
            ) : null}
          </g>

          <text x="16" y="H - 14" className="fill-ink/50 text-[10px] font-bold dark:fill-white/50">
            {Number.isFinite(image)
              ? image > 0
                ? `Real image ${Math.abs(image).toFixed(1)} cm past the lens`
                : `Virtual image ${Math.abs(image).toFixed(1)} cm on the object side`
              : "Refracted rays are parallel: image at infinity"}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Readout label="Object distance u" value={formatDistance(object, true)} />
        <Readout label="Image distance v" value={formatDistance(image, true)} highlight={targetMetric === "v"} />
        <Readout label="Magnification m" value={Number.isFinite(mag) ? mag.toFixed(2) : "∞"} highlight={targetMetric === "m"} />
        <Readout label="Nature" value={!Number.isFinite(image) ? "—" : image > 0 ? "Real, inverted" : "Virtual, upright"} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">{targetLabel}</span>
        <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold tabular-nums", solved ? "bg-mint/30 text-ink" : "bg-volt text-ink")}>
          {solved ? "Target hit" : targetMetric ? "Not yet" : `${focal} cm lens`}
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <Slider label="Focal length f" value={focal} display={`${focal.toFixed(0)} cm`} min={5} max={30} step={1} onChange={setFocal} />
        <Slider label="Object distance u" value={objectMagnitude} display={`${objectMagnitude.toFixed(0)} cm`} min={5} max={60} step={1} onChange={setObjectMagnitude} />
      </div>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        Distances are measured from the lens. The blue ray is parallel to the axis and refracts through F′; the yellow ray passes straight through the centre.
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
