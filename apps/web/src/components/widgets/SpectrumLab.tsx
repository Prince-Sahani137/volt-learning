import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { SPECTRUM_BANDS, bandForWavelength, frequencyHz, photonEnergyEv, spectrumPosition } from "@/lib/emwaves";
import type { SpectrumLabWidget, WidgetProps } from "./types";

const W = 360;
const H = 196;
const STRIP_X = 20;
const STRIP_W = 320;
const STRIP_Y = 96;
const STRIP_H = 34;

const SUP: Record<string, string> = {
  "-": "⁻",
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
};

function sci(value: number, digits = 1): string {
  if (value >= 0.01 && value < 10000) {
    return value >= 100 ? value.toFixed(0) : value.toFixed(value >= 10 ? 1 : 2);
  }
  const exp = Math.floor(Math.log10(value));
  const mantissa = value / 10 ** exp;
  const expText = String(exp)
    .split("")
    .map((char) => SUP[char] ?? char)
    .join("");
  return `${mantissa.toFixed(digits)}×10${expText}`;
}

function sliderForWavelength(wavelength: number): number {
  const clamped = Math.min(1e4, Math.max(1e-12, wavelength));
  return Math.round((4 - Math.log10(clamped)) * 10);
}

export function SpectrumLab({ widget, onChange }: WidgetProps<SpectrumLabWidget>) {
  const config = widget.config ?? {};
  const [slider, setSlider] = useState(sliderForWavelength(config.initialWavelength ?? 550e-9));

  const wavelength = 10 ** (4 - slider / 10);
  const freq = frequencyHz(wavelength);
  const energy = photonEnergyEv(wavelength);
  const band = bandForWavelength(wavelength);
  const bandIndex = SPECTRUM_BANDS.findIndex((item) => item.id === band.id);
  const target = config.targetBand;
  const solved = target != null && band.id === target;

  useEffect(() => {
    onChange({ lambda: wavelength, freq, energyEv: energy, band: bandIndex, solved: solved ? 1 : 0 });
  }, [wavelength, freq, energy, bandIndex, solved, onChange]);

  const markerX = STRIP_X + spectrumPosition(wavelength) * STRIP_W;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-ink/10 bg-cloud/70 p-2 dark:border-white/10 dark:bg-ink/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Electromagnetic spectrum strip with seven bands from radio to gamma. Selected wavelength ${sci(wavelength)} metres lies in the ${band.label} band at frequency ${sci(freq)} hertz and photon energy ${energy.toFixed(2)} electron volts.`}
        >
          {SPECTRUM_BANDS.map((item, index) => {
            const x = STRIP_X + (index * STRIP_W) / SPECTRUM_BANDS.length;
            const width = STRIP_W / SPECTRUM_BANDS.length;
            const active = item.id === band.id;
            return (
              <g key={item.id}>
                <rect
                  x={x}
                  y={STRIP_Y}
                  width={width}
                  height={STRIP_H}
                  fill={item.color}
                  opacity={active ? 1 : 0.42}
                  className={active ? "stroke-ink dark:stroke-white" : "stroke-ink/15 dark:stroke-white/15"}
                  strokeWidth={active ? 2.5 : 1}
                />
                <text
                  x={x + width / 2}
                  y={STRIP_Y + STRIP_H + 14}
                  textAnchor="middle"
                  className={cn("text-[8px] font-extrabold", active ? "fill-ink dark:fill-cream" : "fill-ink/45 dark:fill-white/45")}
                >
                  {item.id === "microwave" ? "Micro" : item.id === "infrared" ? "IR" : item.id === "visible" ? "Vis" : item.id === "ultraviolet" ? "UV" : item.id === "xray" ? "X-ray" : item.id === "gamma" ? "γ" : "Radio"}
                </text>
              </g>
            );
          })}

          {/* Marker */}
          <line x1={markerX} y1={STRIP_Y - 22} x2={markerX} y2={STRIP_Y + STRIP_H + 2} className="stroke-ink dark:stroke-cream" strokeWidth="2" />
          <path d={`M${markerX - 6} ${STRIP_Y - 26} L${markerX + 6} ${STRIP_Y - 26} L${markerX} ${STRIP_Y - 18} Z`} className="fill-ink dark:fill-cream" />

          <text x="20" y="24" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">
            long wavelength · low frequency · low energy
          </text>
          <text x={W - 20} y="24" textAnchor="end" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">
            short · high f · high energy →
          </text>
          <text x={STRIP_X} y={STRIP_Y - 36} className="fill-ink text-[11px] font-extrabold dark:fill-cream">
            {band.label}
          </text>
          <text x={STRIP_X + STRIP_W} y={STRIP_Y - 36} textAnchor="end" className="fill-ink/60 text-[9px] font-bold dark:fill-white/60">
            {band.uses}
          </text>
          <text x={W / 2} y={H - 12} textAnchor="middle" className="fill-ink/55 text-[10px] font-bold dark:fill-white/55">
            λ = {sci(wavelength)} m · f = {sci(freq)} Hz · E = {sci(energy, 2)} eV
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Readout label="Wavelength λ" value={`${sci(wavelength)} m`} />
        <Readout label="Frequency f" value={`${sci(freq)} Hz`} />
        <Readout label="Photon energy" value={`${energy < 0.01 ? sci(energy, 2) : energy.toFixed(2)} eV`} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink/10 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-ink/40">
        <span className="text-sm font-bold text-ink/55 dark:text-cream/55">
          {target != null ? `Target band: ${SPECTRUM_BANDS.find((item) => item.id === target)?.label}` : "Slide across the spectrum"}
        </span>
        <span className={cn("rounded-full px-3 py-1 text-sm font-extrabold", solved ? "bg-mint/30 text-ink" : "bg-volt text-ink")}>
          {solved ? "Target hit" : band.label}
        </span>
      </div>

      <label className="block rounded-2xl border-2 border-ink/10 bg-white px-3 py-2 dark:border-white/10 dark:bg-ink/40">
        <span className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold">Wavelength slider (log scale)</span>
          <span className="rounded-full bg-cloud px-2 py-0.5 text-xs font-extrabold tabular-nums text-ink dark:bg-white/10 dark:text-cream">
            {sci(wavelength)} m
          </span>
        </span>
        <input
          type="range"
          className="volt-range mt-1.5 w-full"
          min={0}
          max={160}
          step={1}
          value={slider}
          aria-label="Wavelength"
          onChange={(event) => setSlider(Number(event.target.value))}
        />
        <span className="mt-1 flex justify-between text-[10px] font-bold text-ink/45 dark:text-cream/45">
          <span>10⁴ m (radio)</span>
          <span>visible ≈ 500 nm</span>
          <span>10⁻¹² m (gamma)</span>
        </span>
      </label>

      <p className="text-center text-xs font-bold text-ink/50 dark:text-cream/50">
        f = c/λ and E = hf. Going left raises λ, which lowers f and photon energy.
      </p>
    </div>
  );
}

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border-2 border-ink/10 bg-white px-3 py-2 dark:border-white/10 dark:bg-ink/40">
      <p className="text-[10px] font-extrabold uppercase tracking-wide text-ink/50 dark:text-cream/50">{label}</p>
      <p className="text-sm font-black tabular-nums">{value}</p>
    </div>
  );
}
