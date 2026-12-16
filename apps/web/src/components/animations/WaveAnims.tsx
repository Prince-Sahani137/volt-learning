import type { ReactNode } from "react";
import { SPECTRUM_BANDS } from "@/lib/emwaves";

const SVG_CLASS = "h-auto w-full select-none";

function Frame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 360 170" className={SVG_CLASS} role="img" aria-label={label}>
      <rect x="4" y="4" width="352" height="162" rx="16" className="fill-white/50 dark:fill-white/5" />
      {children}
    </svg>
  );
}

function sinePath(x0: number, x1: number, y0: number, amp: number, cycles: number, count = 70): string {
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count;
    const x = x0 + t * (x1 - x0);
    const y = y0 - Math.sin(t * Math.PI * 2 * cycles) * amp;
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
}

export function EmWave() {
  const ePath = sinePath(36, 328, 86, 44, 2);
  const bPath = sinePath(36, 328, 86, 24, 2);
  return (
    <Frame label="An electromagnetic wave travelling along x with electric field oscillating vertically and magnetic field oscillating perpendicular to it, in phase.">
      <line x1="26" y1="86" x2="336" y2="86" className="stroke-ink/35 dark:stroke-white/35" strokeWidth="1.5" />
      <path d={ePath} fill="none" stroke="#f4b400" strokeWidth="2" opacity="0.25" />
      <path d={ePath} fill="none" stroke="#f4b400" strokeWidth="3" strokeDasharray="30 34" className="anim-wave" />
      <path d={bPath} fill="none" stroke="#4da8ff" strokeWidth="2" opacity="0.3" transform="skewX(-18) translate(28 0)" />
      <path d={bPath} fill="none" stroke="#4da8ff" strokeWidth="2.6" strokeDasharray="24 30" className="anim-wave" transform="skewX(-18) translate(28 0)" style={{ animationDelay: "0.3s" }} />
      <text x="42" y="34" className="fill-volt text-[10px] font-extrabold">E (vertical)</text>
      <text x="42" y="146" className="fill-sky text-[10px] font-extrabold">B (perpendicular, in phase)</text>
      <text x="330" y="76" textAnchor="end" className="fill-ink/60 text-[9px] font-bold dark:fill-white/60">c →</text>
      <text x="180" y="161" textAnchor="middle" className="fill-ink/60 text-[9px] font-bold dark:fill-white/60">
        E₀ / B₀ = c = 3 × 10⁸ m/s
      </text>
    </Frame>
  );
}

export function SpectrumBands() {
  return (
    <Frame label="A marker sweeping across the seven electromagnetic spectrum bands from radio to gamma rays.">
      {SPECTRUM_BANDS.map((band, index) => {
        const width = 312 / SPECTRUM_BANDS.length;
        const x = 24 + index * width;
        return (
          <g key={band.id}>
            <rect x={x} y="58" width={width} height="34" fill={band.color} opacity="0.82" />
            <text x={x + width / 2} y="110" textAnchor="middle" className="fill-ink/65 text-[7.5px] font-extrabold dark:fill-white/65">
              {band.id === "microwave" ? "Micro" : band.id === "infrared" ? "IR" : band.id === "visible" ? "Vis" : band.id === "ultraviolet" ? "UV" : band.id === "xray" ? "X-ray" : band.id === "gamma" ? "γ" : "Radio"}
            </text>
          </g>
        );
      })}
      <g className="anim-sweep">
        <line x1="24" y1="42" x2="24" y2="98" className="stroke-ink dark:stroke-cream" strokeWidth="2.5" />
        <path d="M18 42 L30 42 L24 50 Z" className="fill-ink dark:fill-cream" />
      </g>
      <text x="24" y="34" className="fill-ink/55 text-[8px] font-bold dark:fill-white/55">long λ · low energy</text>
      <text x="336" y="34" textAnchor="end" className="fill-ink/55 text-[8px] font-bold dark:fill-white/55">short λ · high energy →</text>
      <text x="180" y="146" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        c = fλ and E = hf: as wavelength falls, frequency and energy rise
      </text>
    </Frame>
  );
}

export function LensRays() {
  return (
    <Frame label="Parallel light rays passing through a convex lens and converging at the focus.">
      <line x1="24" y1="84" x2="338" y2="84" className="stroke-ink/30 dark:stroke-white/30" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d="M180 28 Q 204 84 180 140 Q 156 84 180 28 Z" fill="#4da8ff" fillOpacity="0.2" stroke="#4da8ff" strokeWidth="2.5" />
      <path d="M34 58 H180 L252 84 L330 116" fill="none" stroke="#f4b400" strokeWidth="2.5" className="anim-beam" />
      <path d="M34 110 H180 L252 84 L330 52" fill="none" stroke="#f4b400" strokeWidth="2.5" className="anim-beam" style={{ animationDelay: "0.4s" }} />
      <circle cx="252" cy="84" r="7" fill="#ff6b5e" className="anim-pulse-soft" />
      <text x="252" y="104" textAnchor="middle" className="fill-coral text-[9px] font-extrabold">F</text>
      <text x="180" y="24" textAnchor="middle" className="fill-ink/60 text-[9px] font-bold dark:fill-white/60">convex lens</text>
      <text x="180" y="156" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        parallel rays converge at the focal point, a distance f from the lens
      </text>
    </Frame>
  );
}

export function DoubleSlit() {
  return (
    <Frame label="Waves spreading from two slits and overlapping to produce bright and dark fringes on a screen.">
      <defs>
        <clipPath id="ds-clip">
          <rect x="104" y="16" width="206" height="136" />
        </clipPath>
      </defs>
      <line x1="104" y1="22" x2="104" y2="144" className="stroke-ink/50 dark:stroke-white/50" strokeWidth="5" />
      <rect x="99" y="60" width="12" height="10" className="fill-cloud dark:fill-ink" />
      <rect x="99" y="96" width="12" height="10" className="fill-cloud dark:fill-ink" />
      <g clipPath="url(#ds-clip)">
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <circle cx="104" cy="65" r="20" fill="none" stroke="#f4b400" strokeWidth="2" className="anim-ripple" style={{ animationDelay: `${i * 0.55}s` }} />
            <circle cx="104" cy="101" r="20" fill="none" stroke="#4da8ff" strokeWidth="2" className="anim-ripple" style={{ animationDelay: `${i * 0.55 + 0.27}s` }} />
          </g>
        ))}
      </g>
      <line x1="304" y1="25" x2="304" y2="143" className="stroke-ink/45 dark:stroke-white/45" strokeWidth="4" />
      {[42, 62, 84, 104, 126].map((y, i) => (
        <line key={y} x1="306" y1={y} x2="332" y2={y} stroke={i % 2 === 0 ? "#f4b400" : "#94a3b8"} strokeWidth={i % 2 === 0 ? 5 : 2} strokeLinecap="round" />
      ))}
      <text x="180" y="156" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        path difference = nλ gives bright fringes; half-integer λ gives dark
      </text>
    </Frame>
  );
}

export function PolariserFilter() {
  return (
    <Frame label="Unpolarised light passing through a vertical polariser and then a second filter, with transmitted intensity changing.">
      <path d={sinePath(22, 100, 80, 16, 2, 36)} fill="none" stroke="#f4b400" strokeWidth="2" className="anim-wave" />
      <path d={sinePath(22, 100, 80, 10, 2, 36)} fill="none" stroke="#4da8ff" strokeWidth="2" transform="rotate(90 55 80)" className="anim-wave" />
      <rect x="118" y="36" width="16" height="90" rx="4" className="fill-ink/80 dark:fill-cream/80" />
      <line x1="126" y1="44" x2="126" y2="118" stroke="#ffd23f" strokeWidth="3" />
      <path d={sinePath(140, 214, 80, 18, 1.5, 30)} fill="none" stroke="#f4b400" strokeWidth="3" className="anim-wave" />
      <rect x="220" y="36" width="16" height="90" rx="4" className="fill-ink/80 dark:fill-cream/80" />
      <line x1="228" y1="44" x2="228" y2="118" stroke="#ffd23f" strokeWidth="3" transform="rotate(28 228 80)" />
      <path d={sinePath(242, 324, 80, 11, 1.5, 30)} fill="none" stroke="#ffd23f" strokeWidth="3" className="anim-beam" />
      <circle cx="330" cy="80" r="12" className="fill-volt/30 anim-glow" />
      <text x="55" y="28" textAnchor="middle" className="fill-ink/55 text-[8px] font-bold dark:fill-white/55">unpolarised</text>
      <text x="180" y="150" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        after the first filter the wave oscillates in one plane only; I = I₀ cos²θ
      </text>
    </Frame>
  );
}
