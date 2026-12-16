import type { ReactNode } from "react";

const SVG_CLASS = "h-auto w-full select-none";

function Frame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 360 170" className={SVG_CLASS} role="img" aria-label={label}>
      <rect x="4" y="4" width="352" height="162" rx="16" className="fill-white/50 dark:fill-white/5" />
      {children}
    </svg>
  );
}

const INK = "currentColor";

export function CircuitFlow() {
  return (
    <Frame label="Charges circulating around a circuit, lighting a bulb.">
      <defs>
        <marker id="cf-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#f4b400" />
        </marker>
      </defs>
      <rect x="55" y="46" width="250" height="78" rx="6" fill="none" className="stroke-ink/25 dark:stroke-white/25" strokeWidth="5" />
      <path d="M55 85 V124" stroke="#4da8ff" strokeWidth="5" />
      <rect x="30" y="70" width="22" height="30" rx="4" fill="#0e1b2c" className="stroke-white/40 dark:stroke-white/20" strokeWidth="1.5" />
      <text x="41" y="90" textAnchor="middle" className="fill-volt text-[13px] font-black">+</text>
      <text x="41" y="65" textAnchor="middle" className="fill-ink/55 text-[8px] font-bold dark:fill-white/55">cell</text>
      <circle cx="305" cy="85" r="17" className="fill-volt/30 anim-glow" />
      <circle cx="305" cy="85" r="11" fill="#ffd23f" stroke="#0e1b2c" strokeWidth="2" />
      <text x="305" y="120" textAnchor="middle" className="fill-ink/55 text-[8px] font-bold dark:fill-white/55">bulb</text>
      <path d="M70 46 H280" fill="none" stroke="#f4b400" strokeWidth="3" strokeDasharray="7 11" className="anim-dash" markerEnd="url(#cf-arrow)" />
      {Array.from({ length: 5 }, (_, i) => (
        <circle key={i} cx={85} cy="46" r="4.5" fill="#f4b400" className="anim-drift" style={{ animationDelay: `${i * 0.45}s` }} />
      ))}
      <text x="180" y="146" textAnchor="middle" className="fill-ink/60 text-[9px] font-bold dark:fill-white/60">
        conventional current: + to − outside the cell
      </text>
    </Frame>
  );
}

export function ParallelFlow() {
  return (
    <Frame label="Current splitting at a junction and rejoining after two parallel branches.">
      <path d="M45 78 V48 H312 V78 M45 78 V124 H312 V78" fill="none" className="stroke-ink/25 dark:stroke-white/25" strokeWidth="4" />
      <path d="M45 78 H90 M270 78 H312" fill="none" stroke="#4da8ff" strokeWidth="4" />
      <path d="M90 48 H270 M90 124 H270" fill="none" className="stroke-ink/25 dark:stroke-white/25" strokeWidth="4" />
      <rect x="145" y="40" width="40" height="16" rx="4" fill="#0e1b2c" className="stroke-white/40" strokeWidth="1.5" />
      <rect x="145" y="116" width="32" height="16" rx="4" fill="#0e1b2c" className="stroke-white/40" strokeWidth="1.5" />
      <rect x="185" y="116" width="32" height="16" rx="4" fill="#0e1b2c" className="stroke-white/40" strokeWidth="1.5" />
      <circle cx="90" cy="78" r="6" fill="#f4b400" />
      <circle cx="270" cy="78" r="6" fill="#f4b400" />
      {Array.from({ length: 4 }, (_, i) => (
        <circle key={i} cx={105} cy="48" r="4" fill="#f4b400" className="anim-drift" style={{ animationDelay: `${i * 0.3}s` }} />
      ))}
      {Array.from({ length: 2 }, (_, i) => (
        <circle key={i} cx={105} cy="124" r="4" fill="#f4b400" className="anim-drift" style={{ animationDelay: `${i * 0.6}s`, animationDuration: "3.4s" }} />
      ))}
      <text x="180" y="155" textAnchor="middle" className="fill-ink/60 text-[9px] font-bold dark:fill-white/60">
        junction: current splits; the smaller resistance gets the larger share
      </text>
    </Frame>
  );
}

export function CoulombForce() {
  return (
    <Frame label="Two positive charges repelling each other, with force arrows pointing apart.">
      <defs>
        <marker id="coul-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#ff6b5e" />
        </marker>
      </defs>
      <circle cx="125" cy="85" r="22" fill="#ff6b5e" className="anim-pulse-soft" />
      <circle cx="235" cy="85" r="22" fill="#ff6b5e" className="anim-pulse-soft" style={{ animationDelay: "0.9s" }} />
      <text x="125" y="93" textAnchor="middle" className="fill-white text-[22px] font-black">+</text>
      <text x="235" y="93" textAnchor="middle" className="fill-white text-[22px] font-black">+</text>
      <line x1="94" y1="85" x2="45" y2="85" stroke="#ff6b5e" strokeWidth="4" strokeLinecap="round" markerEnd="url(#coul-arrow)" className="anim-glow" />
      <line x1="266" y1="85" x2="315" y2="85" stroke="#ff6b5e" strokeWidth="4" strokeLinecap="round" markerEnd="url(#coul-arrow)" className="anim-glow" style={{ animationDelay: "0.8s" }} />
      <line x1="125" y1="85" x2="235" y2="85" strokeDasharray="4 4" className="stroke-ink/35 dark:stroke-white/35" />
      <text x="180" y="76" textAnchor="middle" className="fill-ink/70 text-[10px] font-extrabold dark:fill-white/70">r</text>
      <text x="180" y="148" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        like charges repel: F = kq₁q₂ / r²
      </text>
    </Frame>
  );
}

export function FieldLines() {
  const curves = [
    "M112 70 C 150 20, 210 20, 248 70",
    "M112 100 C 150 150, 210 150, 248 100",
    "M100 85 C 140 45, 220 45, 260 85",
    "M100 85 C 140 125, 220 125, 260 85",
  ];
  return (
    <Frame label="Electric field lines flowing from a positive charge to a negative charge.">
      <defs>
        <marker id="fl-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#f4b400" />
        </marker>
      </defs>
      {curves.map((d, i) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke="#f4b400"
          strokeWidth="2"
          strokeDasharray="8 8"
          className="anim-dash"
          style={{ animationDelay: `${i * 0.15}s` }}
          markerEnd={i === 0 ? "url(#fl-arrow)" : undefined}
        />
      ))}
      <circle cx="95" cy="85" r="20" fill="#ff6b5e" />
      <circle cx="265" cy="85" r="20" fill="#4da8ff" />
      <text x="95" y="92" textAnchor="middle" className="fill-white text-[20px] font-black">+</text>
      <text x="265" y="92" textAnchor="middle" className="fill-white text-[22px] font-black">−</text>
      <text x="180" y="148" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        field points away from + and towards −
      </text>
    </Frame>
  );
}

export function FluxSurface() {
  const rays = Array.from({ length: 8 }, (_, i) => (i * Math.PI * 2) / 8);
  return (
    <Frame label="Field lines from an enclosed positive charge crossing a closed surface.">
      <ellipse cx="180" cy="85" rx="54" ry="43" fill="#4da8ff" fillOpacity="0.08" className="stroke-sky" strokeWidth="2" strokeDasharray="5 6" />
      <circle cx="180" cy="85" r="16" fill="#ff6b5e" />
      <text x="180" y="91" textAnchor="middle" className="fill-white text-[17px] font-black">+</text>
      {rays.map((a) => (
        <line
          key={a}
          x1={180 + Math.cos(a) * 18}
          y1={85 + Math.sin(a) * 18}
          x2={180 + Math.cos(a) * 78}
          y2={85 + Math.sin(a) * 63}
          stroke="#f4b400"
          strokeWidth="2"
          strokeDasharray="7 8"
          className="anim-dash"
        />
      ))}
      <text x="180" y="151" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        every line leaving the charge crosses the closed surface once
      </text>
    </Frame>
  );
}

export function PotentialHill() {
  return (
    <Frame label="A positive test charge pushed from low to high potential gains energy; released, it moves back down.">
      <rect x="48" y="35" width="22" height="95" rx="4" fill="#4da8ff" />
      <rect x="290" y="35" width="22" height="95" rx="4" fill="#ff6b5e" />
      <text x="59" y="148" textAnchor="middle" className="fill-ink/60 text-[9px] font-bold dark:fill-white/60">low V</text>
      <text x="301" y="148" textAnchor="middle" className="fill-ink/60 text-[9px] font-bold dark:fill-white/60">high V</text>
      <path d="M70 130 C 140 130, 210 45, 290 45" fill="none" stroke="#f4b400" strokeWidth="6" strokeLinecap="round" />
      <g className="anim-oscillate">
        <circle cx="255" cy="57" r="13" fill="#ffd23f" stroke="#0e1b2c" strokeWidth="2" />
        <text x="255" y="63" textAnchor="middle" className="fill-ink text-[14px] font-black">+q</text>
      </g>
      <path d="M220 85 H110" fill="none" stroke="#ff6b5e" strokeWidth="3" strokeDasharray="5 6" className="anim-dash" />
      <text x="180" y="26" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        positive charge naturally rolls from high V to low V
      </text>
    </Frame>
  );
}

export function CapacitorCharge() {
  return (
    <Frame label="Opposite charges building on capacitor plates with an electric field between them.">
      <rect x="118" y="32" width="12" height="86" rx="3" fill="#ff6b5e" />
      <rect x="230" y="32" width="12" height="86" rx="3" fill="#4da8ff" />
      {Array.from({ length: 4 }, (_, i) => (
        <g key={i} className="anim-glow" style={{ animationDelay: `${i * 0.25}s` }}>
          <text x="104" y={48 + i * 20} textAnchor="middle" className="fill-coral text-[15px] font-black">+</text>
          <text x="256" y={48 + i * 20} textAnchor="middle" className="fill-sky text-[17px] font-black">−</text>
        </g>
      ))}
      {[54, 75, 96].map((y) => (
        <path key={y} d={`M134 ${y} H226`} fill="none" stroke="#f4b400" strokeWidth="2.5" strokeDasharray="8 9" className="anim-dash" />
      ))}
      <path d="M118 120 V140 H180 M230 120 V140 H180" fill="none" className="stroke-ink/40 dark:stroke-white/40" strokeWidth="2" />
      <rect x="168" y="132" width="24" height="16" rx="3" fill="#0e1b2c" />
      <text x="180" y="144" textAnchor="middle" className="fill-volt text-[11px] font-black">V</text>
      <text x="180" y="24" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        charge builds until the p.d. across the plates equals the supply
      </text>
    </Frame>
  );
}

export function MagneticField() {
  return (
    <Frame label="Bar magnet with field loops running from north to south and compass needles following them.">
      <ellipse cx="180" cy="82" rx="125" ry="56" fill="none" stroke="#f4b400" strokeWidth="2" strokeDasharray="9 9" className="anim-dash" />
      <ellipse cx="180" cy="82" rx="86" ry="36" fill="none" stroke="#f4b400" strokeWidth="2" strokeDasharray="8 8" className="anim-dash" style={{ animationDelay: "0.3s" }} />
      <rect x="140" y="66" width="40" height="32" rx="4" fill="#4da8ff" />
      <rect x="180" y="66" width="40" height="32" rx="4" fill="#ff6b5e" />
      <text x="160" y="88" textAnchor="middle" className="fill-white text-[14px] font-black">S</text>
      <text x="200" y="88" textAnchor="middle" className="fill-white text-[14px] font-black">N</text>
      <g transform="translate(75 42)">
        <circle r="12" fill="white" className="stroke-ink/30 dark:stroke-white/30" strokeWidth="1.5" />
        <line x1="0" y1="9" x2="0" y2="-9" stroke="#ff6b5e" strokeWidth="2.5" strokeLinecap="round" className="anim-compass" />
      </g>
      <g transform="translate(290 122)">
        <circle r="12" fill="white" className="stroke-ink/30 dark:stroke-white/30" strokeWidth="1.5" />
        <line x1="0" y1="9" x2="0" y2="-9" stroke="#ff6b5e" strokeWidth="2.5" strokeLinecap="round" className="anim-compass" style={{ animationDelay: "0.8s" }} />
      </g>
      <text x="180" y="154" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        outside the magnet, field lines run from N to S
      </text>
    </Frame>
  );
}

export function MagneticDomains() {
  const random = [-35, 25, -15, 40, -25, 10];
  return (
    <Frame label="Domains randomly oriented with no external field, then lining up when a field is applied.">
      <text x="88" y="28" textAnchor="middle" className="fill-ink/60 text-[9px] font-bold dark:fill-white/60">no external field</text>
      <text x="272" y="28" textAnchor="middle" className="fill-ink/60 text-[9px] font-bold dark:fill-white/60">in a magnetic field</text>
      {random.map((deg, i) => {
        const x = 30 + (i % 3) * 40;
        const y = 50 + Math.floor(i / 3) * 40;
        return (
          <g key={i}>
            <rect x={x} y={y} width="32" height="30" rx="5" className="fill-cloud stroke-ink/20 dark:fill-white/10 dark:stroke-white/20" strokeWidth="1.5" />
            <g transform={`translate(${x + 16} ${y + 15}) rotate(${deg})`}>
              <line x1="0" y1="8" x2="0" y2="-8" stroke="#f4b400" strokeWidth="3" strokeLinecap="round" />
            </g>
          </g>
        );
      })}
      {Array.from({ length: 6 }, (_, i) => {
        const x = 208 + (i % 3) * 40;
        const y = 50 + Math.floor(i / 3) * 40;
        return (
          <g key={i} className="anim-glow" style={{ animationDelay: `${i * 0.18}s` }}>
            <rect x={x} y={y} width="32" height="30" rx="5" className="fill-volt/30 stroke-volt" strokeWidth="1.5" />
            <line x1={x + 8} y1={y + 15} x2={x + 25} y2={y + 15} stroke="#0e1b2c" strokeWidth="3" strokeLinecap="round" />
            <path d={`M${x + 20} ${y + 10} L${x + 26} ${y + 15} L${x + 20} ${y + 20}`} fill="none" stroke="#0e1b2c" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      })}
      <text x="180" y="148" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        a ferromagnet has domains; an applied field lines them up
      </text>
    </Frame>
  );
}

export function ChargeDeflect() {
  return (
    <Frame label="A positive charge in a uniform magnetic field moving in a circle because the magnetic force acts towards the centre.">
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2, 3, 4, 5].map((col) => (
          <g key={`${row}-${col}`} transform={`translate(${42 + col * 54} ${42 + row * 32})`} className="stroke-ink/25 dark:stroke-white/25">
            <circle r="7" fill="none" strokeWidth="1.4" />
            <path d="M-4 -4 L4 4 M4 -4 L-4 4" strokeWidth="1.4" />
          </g>
        )),
      )}
      <circle cx="180" cy="85" r="55" fill="none" stroke="#f4b400" strokeWidth="2.5" strokeDasharray="7 7" className="anim-dash" />
      <g transform="translate(180 85)">
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="4.5s" repeatCount="indefinite" />
          <circle cx="55" cy="0" r="8" fill="#ffd23f" stroke="#0e1b2c" strokeWidth="2" />
          <text x="55" y="4" textAnchor="middle" className="fill-ink text-[11px] font-black">+</text>
        </g>
      </g>
      <line x1="180" y1="45" x2="180" y2="76" stroke="#ff6b5e" strokeWidth="3" strokeLinecap="round" />
      <text x="196" y="55" className="fill-coral text-[9px] font-extrabold">F towards centre</text>
      <text x="180" y="154" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        B is into the page (⊗); the magnetic force changes direction, not speed
      </text>
    </Frame>
  );
}

export function MagnetCoil() {
  return (
    <Frame label="A bar magnet oscillating towards and away from a coil while the galvanometer needle swings.">
      <g className="anim-oscillate">
        <rect x="58" y="68" width="34" height="32" rx="4" fill="#4da8ff" />
        <rect x="92" y="68" width="34" height="32" rx="4" fill="#ff6b5e" />
        <text x="75" y="90" textAnchor="middle" className="fill-white text-[14px] font-black">S</text>
        <text x="109" y="90" textAnchor="middle" className="fill-white text-[14px] font-black">N</text>
      </g>
      <path d="M128 72 C 170 54, 212 54, 250 62" fill="none" stroke="#f4b400" strokeWidth="2" strokeDasharray="7 8" className="anim-dash" />
      <path d="M128 96 C 170 112, 212 112, 250 104" fill="none" stroke="#f4b400" strokeWidth="2" strokeDasharray="7 8" className="anim-dash" />
      {[252, 264, 276, 288].map((x) => (
        <ellipse key={x} cx={x} cy="84" rx="8" ry="36" fill="none" stroke="#e0a100" strokeWidth="2.5" />
      ))}
      <text x="270" y="134" textAnchor="middle" className="fill-ink/55 text-[8px] font-bold dark:fill-white/55">coil</text>
      <g transform="translate(180 138)">
        <circle r="20" className="fill-white stroke-ink/40 dark:fill-white/5 dark:stroke-white/40" strokeWidth="2" />
        <line x1="0" y1="0" x2="0" y2="-15" stroke="#ff6b5e" strokeWidth="2.5" strokeLinecap="round" className="anim-needle" />
        <circle r="3" className="fill-ink dark:fill-cream" />
      </g>
      <text x="180" y="27" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        changing flux drives an EMF: the needle swings to show the induced current
      </text>
    </Frame>
  );
}

export function AcWave() {
  const points = Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    const x = 56 + t * 270;
    const y = 82 - Math.sin(t * Math.PI * 4) * 42;
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
  return (
    <Frame label="A sinusoidal alternating voltage oscillating about zero while time advances.">
      <line x1="32" y1="82" x2="336" y2="82" className="stroke-ink/35 dark:stroke-white/35" strokeWidth="1.5" />
      <line x1="56" y1="26" x2="56" y2="138" className="stroke-ink/35 dark:stroke-white/35" strokeWidth="1.5" />
      <path d={points} fill="none" stroke="#f4b400" strokeWidth="2.5" opacity="0.25" />
      <path d={points} fill="none" stroke="#f4b400" strokeWidth="3" strokeDasharray="26 30" className="anim-wave" />
      <line x1="56" y1="82" x2="56" y2="40" stroke="#4da8ff" strokeWidth="2" strokeDasharray="3 3" />
      <text x="64" y="42" className="fill-sky text-[9px] font-extrabold">V₀</text>
      <text x="330" y="100" textAnchor="end" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">time →</text>
      <text x="180" y="154" textAnchor="middle" className="fill-ink/60 text-[10px] font-bold dark:fill-white/60">
        v = V₀ sin(ωt): the wave rises to V₀, falls to −V₀ and repeats every period T
      </text>
    </Frame>
  );
}

export function LcrResonance() {
  return (
    <Frame label="A resonance curve with a sharp peak at the resonant frequency and a marker moving around it.">
      <line x1="38" y1="128" x2="330" y2="128" className="stroke-ink/35 dark:stroke-white/35" strokeWidth="1.5" />
      <line x1="38" y1="126" x2="38" y2="26" className="stroke-ink/35 dark:stroke-white/35" strokeWidth="1.5" />
      <path d="M45 125 C 138 125, 152 40, 182 40 C 212 40, 226 125, 320 125" fill="none" stroke="#f4b400" strokeWidth="3" strokeLinecap="round" />
      <circle cx="182" cy="40" r="7" fill="#ff6b5e" className="anim-pulse-soft" />
      <text x="182" y="28" textAnchor="middle" className="fill-ink/70 text-[9px] font-extrabold dark:fill-white/70">I is maximum at f₀</text>
      <g className="anim-oscillate">
        <line x1="182" y1="42" x2="182" y2="128" stroke="#4da8ff" strokeWidth="1.5" strokeDasharray="3 3" />
      </g>
      <text x="20" y="80" textAnchor="middle" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55" transform="rotate(-90 20 80)">current I</text>
      <text x="300" y="143" textAnchor="end" className="fill-ink/55 text-[9px] font-bold dark:fill-white/55">frequency f →</text>
      <text x="180" y="158" textAnchor="middle" className="fill-ink/60 text-[9px] font-bold dark:fill-white/60">
        at resonance X_L = X_C, Z = R and current peaks
      </text>
    </Frame>
  );
}
