import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/**
 * Manim-inspired animation stage.
 *
 * 3Blue1Brown-style scenes are built from a dark canvas, glowing vector
 * arrows and dots, smooth time-driven motion, and short narrated beats. Every
 * animation is fully described by the current time `t`, so it interpolates at
 * 60 fps with requestAnimationFrame (never CSS keyframes) and can be paused,
 * scrubbed or slowed down without losing its place.
 */

export const C = {
  cream: "#f7f3e8",
  muted: "#9aa6c4",
  dim: "#5d6887",
  gold: "#ffd23f",
  goldDeep: "#f4b400",
  sky: "#5ab6ff",
  coral: "#ff7168",
  mint: "#4fe3a6",
  violet: "#b596ff",
} as const;

export const TAU = Math.PI * 2;
export const DEG = Math.PI / 180;

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const smooth = (p: number) => {
  const x = clamp(p);
  return x * x * (3 - 2 * x);
};
export const easeInOut = (p: number) => {
  const x = clamp(p);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOut = (p: number) => 1 - Math.pow(1 - clamp(p), 3);
/** Progress through a time window as a smooth 0..1 value. */
export const windowed = (t: number, start: number, end: number) => smooth(clamp((t - start) / Math.max(1e-6, end - start)));
/** Smooth 0→1→0 ping-pong over one loop. */
export const breathe = (t: number, duration: number) => 0.5 - 0.5 * Math.cos(TAU * (t / duration));
export const fmt = (v: number, digits = 1) => v.toFixed(digits);

export type Pt = { x: number; y: number };
export type Beat = { at: number; text: string };

export type StageScene = (t: number, p: number, uid: string) => ReactNode;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches),
  );
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return reduced;
}

function PlayPauseIcon({ playing }: { playing: boolean }) {
  return playing ? (
    <svg viewBox="0 0 12 12" className="h-3.5 w-3.5" aria-hidden="true">
      <rect x="2" y="1.5" width="3" height="9" rx="0.8" fill="currentColor" />
      <rect x="7" y="1.5" width="3" height="9" rx="0.8" fill="currentColor" />
    </svg>
  ) : (
    <svg viewBox="0 0 12 12" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M3 1.5v9l7.5-4.5Z" fill="currentColor" />
    </svg>
  );
}

function ReplayIcon() {
  return (
    <svg viewBox="0 0 12 12" className="h-3.5 w-3.5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M2.2 6a3.8 3.8 0 1 0 1.1-2.7" />
      <path d="M2 1.7v2.4h2.4" />
    </svg>
  );
}

const SPEEDS = [0.5, 1, 1.5, 2] as const;

export function ManimStage({
  label,
  duration,
  beats,
  children,
}: {
  label: string;
  duration: number;
  beats: Beat[];
  children: StageScene;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [t, setT] = useState(0);
  const [onScreen, setOnScreen] = useState(true);
  const tRef = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setOnScreen(entry ? entry.isIntersecting : true);
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !onScreen) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.06, Math.max(0, (now - last) / 1000));
      last = now;
      let next = tRef.current + dt * speed;
      if (next >= duration) next %= duration;
      tRef.current = next;
      setT(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, onScreen, speed, duration]);

  const progress = clamp(t / duration, 0, 1);
  let beatIndex = 0;
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i];
    if (b && progress + 1e-6 >= b.at) beatIndex = i;
  }
  const beat = beats[beatIndex] ?? beats[0];

  const seek = (value: number) => {
    const next = clamp(value, 0, duration);
    tRef.current = next;
    setT(next);
  };
  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(speed as (typeof SPEEDS)[number]);
    setSpeed(SPEEDS[(idx + 1) % SPEEDS.length] ?? 1);
  };

  return (
    <div
      ref={rootRef}
      data-animation-stage=""
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#070c1b] text-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
    >
      <div className="flex items-center justify-between px-3 pt-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] text-cream/70">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#ff7168]" />
          Live
        </span>
        <span className="text-[10px] font-extrabold tabular-nums text-cream/45">
          {beats.length > 1 ? `${beatIndex + 1}/${beats.length}` : ""}
        </span>
      </div>

      <svg viewBox="0 0 480 270" role="img" aria-label={label} className="block h-auto w-full select-none">
        <defs>
          <radialGradient id={`${uid}-bg`} cx="50%" cy="38%" r="78%">
            <stop offset="0%" stopColor="#1a2652" />
            <stop offset="55%" stopColor="#0c1330" />
            <stop offset="100%" stopColor="#060a17" />
          </radialGradient>
          <pattern id={`${uid}-grid`} width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M30 0H0V30" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1" />
          </pattern>
          <radialGradient id={`${uid}-goldGlow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={C.gold} stopOpacity="0.55" />
            <stop offset="100%" stopColor={C.gold} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-skyGlow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={C.sky} stopOpacity="0.5" />
            <stop offset="100%" stopColor={C.sky} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-coralGlow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={C.coral} stopOpacity="0.55" />
            <stop offset="100%" stopColor={C.coral} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="480" height="270" fill={`url(#${uid}-bg)`} />
        <rect width="480" height="270" fill={`url(#${uid}-grid)`} />
        {children(t, progress, uid)}
      </svg>

      <div className="flex min-h-[6.5rem] items-center justify-center px-4 py-2 text-center text-[13px] font-extrabold leading-snug text-cream/95 sm:min-h-[5.5rem] sm:px-6 sm:text-[15px]">
        {beat ? (
          <p key={beatIndex} className="anim-fade max-w-[38rem] text-balance">
            {beat.text}
          </p>
        ) : null}
      </div>

      <div className="flex items-center gap-2 border-t border-white/10 bg-white/[0.04] px-3 py-2">
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          aria-label={playing ? "Pause animation" : "Play animation"}
          title={playing ? "Pause" : "Play"}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ffd23f] text-[#070c1b] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd23f]/60"
        >
          <PlayPauseIcon playing={playing} />
        </button>
        <button
          type="button"
          onClick={() => {
            seek(0);
            setPlaying(true);
          }}
          aria-label="Replay animation"
          title="Replay"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-cream/85 transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd23f]/60"
        >
          <ReplayIcon />
        </button>
        <input
          type="range"
          min={0}
          max={duration}
          step={0.02}
          value={t}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label="Animation timeline"
          className="volt-range min-w-0 flex-1"
          style={{ accentColor: C.gold }}
        />
        <button
          type="button"
          onClick={cycleSpeed}
          aria-label={`Animation speed ${speed} times`}
          title="Playback speed"
          className="w-11 shrink-0 rounded-full bg-white/10 px-2 py-1 text-[11px] font-black tabular-nums text-cream/85 transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd23f]/60"
        >
          {speed}×
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared drawing primitives                                           */
/* ------------------------------------------------------------------ */

export function Dot({
  x,
  y,
  r = 4,
  fill = C.gold,
  opacity = 1,
}: {
  x: number;
  y: number;
  r?: number;
  fill?: string;
  opacity?: number;
}) {
  return <circle cx={x} cy={y} r={r} fill={fill} opacity={opacity} />;
}

/** A glowing comet trail: newest point first, fading out behind it. */
export function Trail({
  points,
  fill = C.gold,
  r = 4,
  opacity = 0.55,
}: {
  points: Pt[];
  fill?: string;
  r?: number;
  opacity?: number;
}) {
  return (
    <>
      {points.map((pt, i) => {
        const k = 1 - i / (points.length + 0.6);
        return <circle key={i} cx={pt.x} cy={pt.y} r={Math.max(1.2, r * k)} fill={fill} opacity={opacity * k} />;
      })}
    </>
  );
}

export function Arrow({
  x1,
  y1,
  x2,
  y2,
  color = C.gold,
  width = 3,
  opacity = 1,
  head = 10,
  dashed = false,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  width?: number;
  opacity?: number;
  head?: number;
  dashed?: boolean;
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return null;
  const ux = dx / len;
  const uy = dy / len;
  const h = Math.min(head, len * 0.95);
  const bx = x2 - ux * h;
  const by = y2 - uy * h;
  const nx = -uy;
  const ny = ux;
  const w = h * 0.48;
  return (
    <g opacity={opacity}>
      <line
        x1={x1}
        y1={y1}
        x2={bx}
        y2={by}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={dashed ? "5 5" : undefined}
      />
      <polygon
        points={`${x2.toFixed(2)},${y2.toFixed(2)} ${(bx + nx * w).toFixed(2)},${(by + ny * w).toFixed(2)} ${(bx - nx * w).toFixed(2)},${(by - ny * w).toFixed(2)}`}
        fill={color}
      />
    </g>
  );
}

export function Tag({
  x,
  y,
  children,
  color = C.cream,
  anchor = "start",
  size = 11,
  opacity = 1,
}: {
  x: number;
  y: number;
  children: ReactNode;
  color?: string;
  anchor?: "start" | "middle" | "end";
  size?: number;
  opacity?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={color}
      fontSize={size}
      fontWeight={800}
      opacity={opacity}
      style={{ fontVariantNumeric: "tabular-nums" }}
    >
      {children}
    </text>
  );
}

/** Soft glow disc behind a bright point. */
export function Glow({
  x,
  y,
  r,
  color = "gold",
  opacity = 0.8,
  uid,
}: {
  x: number;
  y: number;
  r: number;
  color?: "gold" | "sky" | "coral";
  opacity?: number;
  uid: string;
}) {
  return <circle cx={x} cy={y} r={r} fill={`url(#${uid}-${color}Glow)`} opacity={opacity} />;
}

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */

export const rectPoint = (u: number, x: number, y: number, w: number, h: number, r: number): Pt => {
  const sw = w - 2 * r;
  const sh = h - 2 * r;
  const arc = (Math.PI * r) / 2;
  const total = 2 * sw + 2 * sh + 4 * arc;
  let d = (((u % 1) + 1) % 1) * total;
  if (d <= sw) return { x: x + r + d, y };
  d -= sw;
  if (d <= arc) {
    const a = -Math.PI / 2 + (d / arc) * (Math.PI / 2);
    return { x: x + w - r + Math.cos(a) * r, y: y + r + Math.sin(a) * r };
  }
  d -= arc;
  if (d <= sh) return { x: x + w, y: y + r + d };
  d -= sh;
  if (d <= arc) {
    const a = (d / arc) * (Math.PI / 2);
    return { x: x + w - r + Math.cos(a) * r, y: y + h - r + Math.sin(a) * r };
  }
  d -= arc;
  if (d <= sw) return { x: x + w - r - d, y: y + h };
  d -= sw;
  if (d <= arc) {
    const a = Math.PI / 2 + (d / arc) * (Math.PI / 2);
    return { x: x + r + Math.cos(a) * r, y: y + h - r + Math.sin(a) * r };
  }
  d -= arc;
  if (d <= sh) return { x, y: y + h - r - d };
  d -= sh;
  const a = Math.PI + (d / arc) * (Math.PI / 2);
  return { x: x + r + Math.cos(a) * r, y: y + r + Math.sin(a) * r };
};

export const cubic = (p0: Pt, p1: Pt, p2: Pt, p3: Pt, s: number): Pt => {
  const u = 1 - s;
  return {
    x: u * u * u * p0.x + 3 * u * u * s * p1.x + 3 * u * s * s * p2.x + s * s * s * p3.x,
    y: u * u * u * p0.y + 3 * u * u * s * p1.y + 3 * u * s * s * p2.y + s * s * s * p3.y,
  };
};

export const bezierPath = (p0: Pt, p1: Pt, p2: Pt, p3: Pt) =>
  `M${p0.x} ${p0.y} C${p1.x} ${p1.y} ${p2.x} ${p2.y} ${p3.x} ${p3.y}`;

export function samplePath(fn: (s: number) => Pt, n = 48, s0 = 0, s1 = 1): string {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const pt = fn(lerp(s0, s1, i / n));
    d += `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    if (i < n) d += " ";
  }
  return d;
}

/** A sine wave along x with a travelling phase. */
export function sinePoints(
  x0: number,
  x1: number,
  y0: number,
  amp: number,
  cycles: number,
  phase = 0,
  count = 72,
): string {
  let d = "";
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    const x = lerp(x0, x1, u);
    const y = y0 - Math.sin(phase + TAU * cycles * u) * amp;
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    if (i < count) d += " ";
  }
  return d;
}

/** Point at fraction `u` along a polyline (by arc length). */
export function polyPoint(pts: Pt[], u: number): Pt {
  const segs: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (!a || !b) continue;
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    segs.push(d);
    total += d;
  }
  let target = clamp(u) * total;
  for (let i = 0; i < segs.length; i++) {
    const d = segs[i] ?? 0;
    if (target <= d || i === segs.length - 1) {
      const a = pts[i] ?? { x: 0, y: 0 };
      const b = pts[i + 1] ?? a;
      const f = d > 0 ? clamp(target / d) : 0;
      return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) };
    }
    target -= d;
  }
  return pts[pts.length - 1] ?? { x: 0, y: 0 };
}

/** A comet trail sampled from a position function `at(time)`. */
export function trailAlong(at: (time: number) => Pt, t: number, dt: number, count = 6): Pt[] {
  return Array.from({ length: count }, (_, i) => at(t - (i + 1) * dt));
}
