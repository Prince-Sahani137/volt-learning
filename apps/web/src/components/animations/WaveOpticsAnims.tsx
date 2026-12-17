import { SPECTRUM_BANDS } from "@/lib/emwaves";
import {
  Arrow,
  C,
  Glow,
  ManimStage,
  Tag,
  TAU,
  breathe,
  clamp,
  lerp,
  sinePoints,
  smooth,
  type Pt,
} from "./stage";

/* ------------------------------------------------------------------ */
/* 23. EmWave — travelling electric and magnetic fields                */
/* ------------------------------------------------------------------ */

export function EmWave() {
  const DURATION = 8;
  const X0 = 58;
  const X1 = 444;
  const AXIS = 136;
  return (
    <ManimStage
      label="An electromagnetic wave travelling along x with a vertical electric field and a perpendicular magnetic field, in step."
      duration={DURATION}
      beats={[
        { at: 0, text: "A changing electric field creates a magnetic field, and a changing magnetic field creates an electric field." },
        { at: 0.34, text: "The two fields keep leapfrogging each other and travel together as a wave." },
        { at: 0.68, text: "They are in step, at right angles, and travel at the speed of light c." },
      ]}
    >
      {(t, _p, uid) => {
        const phase = TAU * 2 * (t / DURATION);
        const U = (x: number) => (x - X0) / (X1 - X0);
        const eAmp = (x: number) => 48 * Math.sin(phase - TAU * 2 * U(x));
        const bDiag = (x: number) => 25 * Math.sin(phase - TAU * 2 * U(x));
        const xs = Array.from({ length: 15 }, (_, i) => X0 + 8 + i * ((X1 - X0 - 16) / 14));
        const ePath = sinePoints(X0, X1, AXIS, 48, -2, phase, 90);
        let bPath = "";
        for (let i = 0; i <= 70; i++) {
          const x = lerp(X0, X1, i / 70);
          const b = bDiag(x);
          bPath += `${i === 0 ? "M" : "L"}${(x + 0.45 * b).toFixed(1)} ${(AXIS + 0.3 * b).toFixed(1)}${i < 70 ? " " : ""}`;
        }
        return (
          <>
            {/* Axis */}
            <line x1={30} y1={AXIS} x2={460} y2={AXIS} stroke="rgba(255,255,255,0.22)" strokeWidth={1.5} />
            <Arrow x1={430} y1={AXIS} x2={462} y2={AXIS} color="rgba(255,255,255,0.4)" width={1.6} head={8} />

            {/* E field: vertical arrows */}
            {xs.map((x, i) => {
              const e = eAmp(x);
              return (
                <Arrow
                  key={`e${i}`}
                  x1={x}
                  y1={AXIS}
                  x2={x}
                  y2={AXIS - e}
                  color={C.gold}
                  width={2}
                  head={6}
                  opacity={0.85}
                />
              );
            })}
            <path d={ePath} fill="none" stroke={C.gold} strokeWidth={4.5} opacity={0.18} />
            <path d={ePath} fill="none" stroke={C.gold} strokeWidth={2.4} />

            {/* B field: diagonal arrows */}
            {xs.map((x, i) => {
              const b = bDiag(x);
              return (
                <Arrow
                  key={`b${i}`}
                  x1={x}
                  y1={AXIS}
                  x2={x + 0.45 * b}
                  y2={AXIS + 0.3 * b}
                  color={C.sky}
                  width={2}
                  head={6}
                  opacity={0.8}
                />
              );
            })}
            <path d={bPath} fill="none" stroke={C.sky} strokeWidth={4} opacity={0.18} />
            <path d={bPath} fill="none" stroke={C.sky} strokeWidth={2.2} />

            {/* Field crest glows travelling with the wave */}
            {[0, 1].map((k) => {
              const u = (((phase / TAU - 0.25 - k) / 2) % 1 + 1) % 1;
              const x = lerp(X0, X1, u);
              return <Glow key={k} x={x} y={AXIS - 48} r={18} color="gold" opacity={Math.abs(Math.sin(Math.PI * u * 2 + 0)) * 0.5} uid={uid} />;
            })}

            <Tag x={22} y={30} color={C.gold} size={12}>
              E
            </Tag>
            <Tag x={22} y={252} color={C.sky} size={12}>
              B
            </Tag>
            <Tag x={456} y={158} anchor="end" color={C.muted} size={10}>
              c →
            </Tag>
            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              E₀ / B₀ = c = 3 × 10⁸ m/s
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 24. SpectrumBands — sweeping the EM spectrum with a live wave       */
/* ------------------------------------------------------------------ */

const SPECTRUM_LABEL_WIDTH = 58;

export function SpectrumBands() {
  const DURATION = 10;
  return (
    <ManimStage
      label="A marker sweeping smoothly across the seven electromagnetic spectrum bands while the wavelength of the wave changes live."
      duration={DURATION}
      beats={[
        { at: 0, text: "Radio waves are long and lazy; gamma rays are tiny and super energetic." },
        { at: 0.34, text: "All of them travel at the same speed of light: c = fλ." },
        { at: 0.68, text: "Shorter wavelength means higher frequency and higher photon energy: E = hf." },
      ]}
    >
      {(t, _p, uid) => {
        const sweep = breathe(t, DURATION);
        const markerX = 46 + (440 - 46) * sweep;
        const rawIndex = Math.floor(((markerX - 40) / (SPECTRUM_BANDS.length * SPECTRUM_LABEL_WIDTH)) * SPECTRUM_BANDS.length);
        const bandIndex = Math.max(0, Math.min(SPECTRUM_BANDS.length - 1, rawIndex));
        const band = SPECTRUM_BANDS[bandIndex] ?? SPECTRUM_BANDS[0]!;
        const color = band.color;
        const cycles = lerp(1.2, 19, sweep);
        const wave = sinePoints(58, 424, 208, 17, cycles, -TAU * 1.8 * (t / DURATION), 120);
        return (
          <>
            {/* Spectrum strip */}
            {SPECTRUM_BANDS.map((b, i) => {
              const x = 40 + i * SPECTRUM_LABEL_WIDTH;
              const selected = i === bandIndex;
              return (
                <g key={b.id}>
                  <rect
                    x={x}
                    y={92}
                    width={SPECTRUM_LABEL_WIDTH}
                    height={46}
                    fill={b.color}
                    opacity={selected ? 0.95 : 0.55}
                  />
                  {selected ? (
                    <rect x={x} y={92} width={SPECTRUM_LABEL_WIDTH} height={46} fill="none" stroke={C.cream} strokeWidth={2.4} />
                  ) : null}
                  <Tag
                    x={x + SPECTRUM_LABEL_WIDTH / 2}
                    y={158}
                    anchor="middle"
                    color={selected ? C.cream : C.muted}
                    size={9}
                  >
                    {b.id === "microwave"
                      ? "Micro"
                      : b.id === "infrared"
                        ? "IR"
                        : b.id === "visible"
                          ? "Vis"
                          : b.id === "ultraviolet"
                            ? "UV"
                            : b.id === "xray"
                              ? "X-ray"
                              : b.id === "gamma"
                                ? "γ"
                                : "Radio"}
                  </Tag>
                </g>
              );
            })}

            {/* Sweep marker */}
            <line x1={markerX} y1={66} x2={markerX} y2={186} stroke={C.cream} strokeWidth={2.2} />
            <polygon points={`${markerX - 6},62 ${markerX + 6},62 ${markerX},72`} fill={color} />
            <Glow x={markerX} y={115} r={26} color="gold" opacity={0.5} uid={uid} />

            <Tag x={40} y={84} color={C.muted} size={10}>
              long λ · low energy
            </Tag>
            <Tag x={448} y={84} anchor="end" color={C.muted} size={10}>
              short λ · high energy →
            </Tag>

            {/* Live wavelength preview */}
            <path d={wave} fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" opacity={0.95} />
            <Tag x={22} y={30} color={color} size={14}>
              {band.label}
            </Tag>
            <Tag x={466} y={30} anchor="end" color={C.gold} size={11}>
              c = fλ · E = hf
            </Tag>
            <Tag x={240} y={246} anchor="middle" color={C.muted} size={10}>
              one wave, shrinking as the marker moves right
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 25. LensRays — parallel rays bending to the focus                   */
/* ------------------------------------------------------------------ */

const LENS_X = 268;
const FOCUS_X = 352;
const AXIS_Y = 136;

export function LensRays() {
  const DURATION = 8;
  const rayYs = [66, 100, 172, 206];
  return (
    <ManimStage
      label="Parallel light rays bending through a convex lens and converging at the focal point."
      duration={DURATION}
      beats={[
        { at: 0, text: "A convex lens is thicker in the middle: it bends light." },
        { at: 0.34, text: "Rays that arrive parallel all meet at one point: the focus F." },
        { at: 0.68, text: "The distance from the lens to the focus is the focal length f." },
      ]}
    >
      {(t, _p, uid) => {
        const p = t / DURATION;
        const a = smooth(clamp(p / 0.42));
        const b = smooth(clamp((p - 0.32) / 0.42));
        const focusGlow = smooth(clamp((p - 0.55) / 0.2)) * (0.65 + 0.35 * Math.sin(TAU * p * 3));
        return (
          <>
            {/* Axis */}
            <line x1={22} y1={AXIS_Y} x2={466} y2={AXIS_Y} stroke="rgba(255,255,255,0.22)" strokeDasharray="4 5" strokeWidth={1.5} />

            {/* Lens */}
            <path
              d={`M${LENS_X} 34 Q ${LENS_X + 30} ${AXIS_Y} ${LENS_X} 238 Q ${LENS_X - 30} ${AXIS_Y} ${LENS_X} 34 Z`}
              fill="rgba(90,182,255,0.14)"
              stroke={C.sky}
              strokeWidth={2.6}
            />
            <Tag x={LENS_X} y={26} anchor="middle" color={C.sky} size={10}>
              convex lens
            </Tag>

            {/* Focus */}
            <Glow x={FOCUS_X} y={AXIS_Y} r={26 + 10 * focusGlow} color="coral" opacity={0.35 + 0.45 * focusGlow} uid={uid} />
            <circle cx={FOCUS_X} cy={AXIS_Y} r={6} fill={C.coral} />
            <Tag x={FOCUS_X} y={AXIS_Y + 24} anchor="middle" color={C.coral} size={12}>
              F
            </Tag>

            {/* Rays */}
            {rayYs.map((y0, i) => {
              const incEnd = 34 + (LENS_X - 34) * a;
              const slope = (AXIS_Y - y0) / (FOCUS_X - LENS_X);
              const fullX = 460;
              const fullY = y0 + slope * (fullX - LENS_X);
              const refEndX = LENS_X + (fullX - LENS_X) * b;
              const refEndY = y0 + slope * (refEndX - LENS_X);
              return (
                <g key={i}>
                  <line x1={34} y1={y0} x2={LENS_X} y2={y0} stroke={C.gold} strokeWidth={2} opacity={0.2} />
                  <line x1={LENS_X} y1={y0} x2={fullX} y2={fullY} stroke={C.gold} strokeWidth={2} opacity={0.2} />
                  <line x1={34} y1={y0} x2={incEnd} y2={y0} stroke={C.gold} strokeWidth={2.8} strokeLinecap="round" />
                  {b > 0 ? (
                    <line x1={LENS_X} y1={y0} x2={refEndX} y2={refEndY} stroke={C.gold} strokeWidth={2.8} strokeLinecap="round" />
                  ) : null}
                  {a < 1 ? (
                    <>
                      <Glow x={incEnd} y={y0} r={12} color="gold" opacity={0.7} uid={uid} />
                      <circle cx={incEnd} cy={y0} r={3.2} fill={C.gold} />
                    </>
                  ) : null}
                  {b > 0 && b < 1 ? (
                    <>
                      <Glow x={refEndX} y={refEndY} r={12} color="gold" opacity={0.7} uid={uid} />
                      <circle cx={refEndX} cy={refEndY} r={3.2} fill={C.gold} />
                    </>
                  ) : null}
                </g>
              );
            })}

            <Tag x={22} y={48} color={C.muted} size={10}>
              parallel rays
            </Tag>
            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              all meet at focus F
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 26. LensImage — object sliding through real and virtual regimes     */
/* ------------------------------------------------------------------ */

/** Extend the ray from p1 through p2 until it leaves the drawing box. */
function extendToBox(p1: Pt, p2: Pt, box: { x1: number; x2: number; y1: number; y2: number }): Pt {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  let tMax = Infinity;
  if (dx > 1e-6) tMax = Math.min(tMax, (box.x2 - p1.x) / dx);
  else if (dx < -1e-6) tMax = Math.min(tMax, (box.x1 - p1.x) / dx);
  if (dy > 1e-6) tMax = Math.min(tMax, (box.y2 - p1.y) / dy);
  else if (dy < -1e-6) tMax = Math.min(tMax, (box.y1 - p1.y) / dy);
  if (!Number.isFinite(tMax) || tMax < 0) tMax = 1;
  return { x: p1.x + dx * tMax, y: p1.y + dy * tMax };
}

const LENS_IMAGE_X = 268;
const LENS_IMAGE_F = 58;
const LENS_IMAGE_AXIS = 136;
const LENS_IMAGE_HO = 34;
const IMAGE_BOX = { x1: 18, x2: 472, y1: 16, y2: 256 };

export function LensImage() {
  const DURATION = 12;
  return (
    <ManimStage
      label="An object sliding in front of a convex lens while rays trace the real and then virtual image."
      duration={DURATION}
      beats={[
        { at: 0, text: "Rays from the top of the object bend through the lens and meet to form the image." },
        { at: 0.33, text: "Object beyond F: the image is real, upside down, and can be caught on a screen." },
        { at: 0.66, text: "Object inside F: the rays spread out, so the image is virtual, upright and enlarged." },
      ]}
    >
      {(t, _p, uid) => {
        const p = t / DURATION;
        const realRegime = p < 0.5;
        let d: number;
        if (realRegime) {
          d = lerp(2.75 * LENS_IMAGE_F, 1.42 * LENS_IMAGE_F, smooth(clamp(p / 0.44)));
        } else {
          d = lerp(0.28 * LENS_IMAGE_F, 0.6 * LENS_IMAGE_F, smooth(clamp((p - 0.5) / 0.44)));
        }
        const v = (LENS_IMAGE_F * d) / (d - LENS_IMAGE_F);
        const m = -v / d;
        const xo = LENS_IMAGE_X - d;
        const xi = LENS_IMAGE_X + v;
        const hi = m * LENS_IMAGE_HO;
        const yTop = LENS_IMAGE_AXIS - LENS_IMAGE_HO;
        const yTip = LENS_IMAGE_AXIS - hi;

        // Smoothly fade the drawing while the object hops between regimes.
        let op = 1;
        if (realRegime) op = 1 - smooth(clamp((p - 0.44) / 0.06));
        else if (p < 0.56) op = smooth(clamp((p - 0.5) / 0.06));
        else if (p > 0.94) op = 1 - smooth(clamp((p - 0.94) / 0.06));
        op *= smooth(clamp(p / 0.015));

        const F_left = { x: LENS_IMAGE_X - LENS_IMAGE_F, y: LENS_IMAGE_AXIS };
        const F_right = { x: LENS_IMAGE_X + LENS_IMAGE_F, y: LENS_IMAGE_AXIS };

        // Ray A: parallel to axis, then through F_right.
        const L1 = { x: LENS_IMAGE_X, y: yTop };
        const rayAEnd = extendToBox(L1, F_right, IMAGE_BOX);
        // Ray B: through the optical centre.
        const Cc = { x: LENS_IMAGE_X, y: LENS_IMAGE_AXIS };
        const rayBEnd = extendToBox({ x: xo, y: yTop }, Cc, IMAGE_BOX);
        // Ray C (only when object is beyond F): through F_left, then parallel.
        let L3: Pt | null = null;
        let rayCEnd: Pt | null = null;
        if (realRegime) {
          const slope = (F_left.y - yTop) / (F_left.x - xo);
          const yL3 = yTop + (LENS_IMAGE_X - xo) * slope;
          L3 = { x: LENS_IMAGE_X, y: yL3 };
          rayCEnd = { x: IMAGE_BOX.x2, y: yL3 };
        }
        const imageTip = { x: xi, y: yTip };
        const regimeLabel = realRegime ? "object beyond F → real, inverted image" : "object inside F → virtual, upright image";
        return (
          <>
            {/* Axis + lens */}
            <line x1={18} y1={LENS_IMAGE_AXIS} x2={470} y2={LENS_IMAGE_AXIS} stroke="rgba(255,255,255,0.22)" strokeDasharray="4 5" strokeWidth={1.5} />
            <path
              d={`M${LENS_IMAGE_X} 34 Q ${LENS_IMAGE_X + 30} ${LENS_IMAGE_AXIS} ${LENS_IMAGE_X} 238 Q ${LENS_IMAGE_X - 30} ${LENS_IMAGE_AXIS} ${LENS_IMAGE_X} 34 Z`}
              fill="rgba(90,182,255,0.13)"
              stroke={C.sky}
              strokeWidth={2.4}
            />
            <circle cx={F_left.x} cy={F_left.y} r={4} fill={C.coral} />
            <circle cx={F_right.x} cy={F_right.y} r={4} fill={C.coral} />
            <Tag x={F_left.x} y={LENS_IMAGE_AXIS + 18} anchor="middle" color={C.coral} size={10}>
              F
            </Tag>
            <Tag x={F_right.x} y={LENS_IMAGE_AXIS + 18} anchor="middle" color={C.coral} size={10}>
              F′
            </Tag>
            <Tag x={LENS_IMAGE_X} y={26} anchor="middle" color={C.sky} size={10}>
              lens
            </Tag>

            <g opacity={op}>
              {/* Rays */}
              <line x1={xo} y1={yTop} x2={L1.x} y2={L1.y} stroke={C.gold} strokeWidth={2.2} />
              <line x1={L1.x} y1={L1.y} x2={rayAEnd.x} y2={rayAEnd.y} stroke={C.gold} strokeWidth={2.2} />
              <line x1={xo} y1={yTop} x2={rayBEnd.x} y2={rayBEnd.y} stroke={C.cream} strokeWidth={2.2} />
              {L3 && rayCEnd ? (
                <>
                  <line x1={xo} y1={yTop} x2={L3.x} y2={L3.y} stroke={C.sky} strokeWidth={2} />
                  <line x1={L3.x} y1={L3.y} x2={rayCEnd.x} y2={rayCEnd.y} stroke={C.sky} strokeWidth={2} />
                </>
              ) : null}

              {/* Backward extensions for the virtual image */}
              {!realRegime ? (
                <>
                  <line x1={L1.x} y1={L1.y} x2={imageTip.x} y2={imageTip.y} stroke={C.gold} strokeWidth={1.6} strokeDasharray="5 5" opacity={0.7} />
                  <line x1={xo} y1={yTop} x2={imageTip.x} y2={imageTip.y} stroke={C.cream} strokeWidth={1.6} strokeDasharray="5 5" opacity={0.55} />
                </>
              ) : null}

              {/* Object */}
              <Arrow x1={xo} y1={LENS_IMAGE_AXIS} x2={xo} y2={yTop} color={C.gold} width={3.2} head={9} />
              <Tag x={xo} y={LENS_IMAGE_AXIS + 16} anchor="middle" color={C.gold} size={9} opacity={0.8}>
                object
              </Tag>

              {/* Image */}
              <Arrow x1={xi} y1={LENS_IMAGE_AXIS} x2={xi} y2={yTip} color={C.coral} width={3.2} head={9} />
              <Glow x={xi} y={yTip} r={18} color="coral" opacity={0.75} uid={uid} />
              <circle cx={xi} cy={yTip} r={4} fill={C.coral} />
              <Tag x={xi} y={yTip + (realRegime ? 14 : -10)} anchor="middle" color={C.coral} size={9} opacity={0.9}>
                image
              </Tag>
            </g>

            <Tag x={22} y={28} color={realRegime ? C.gold : C.mint} size={10} opacity={0.4 + 0.6 * op}>
              {regimeLabel}
            </Tag>
            <Tag x={466} y={28} anchor="end" color={C.coral} size={11} opacity={0.4 + 0.6 * op}>
              m = {m.toFixed(2)}
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 27. DoubleSlit — two slits making a row of bright stripes           */
/* ------------------------------------------------------------------ */

const FRINGE_CENTERS = [-3, -2, -1, 0, 1, 2, 3].map((k) => ({
  y: 136 + k * 38,
  strength: Math.exp(-k * k * 0.28),
}));

export function DoubleSlit() {
  const DURATION = 9;
  const slitY1 = 123;
  const slitY2 = 147;
  return (
    <ManimStage
      label="Waves spreading from two slits, overlapping to make bright and dark fringes on a screen."
      duration={DURATION}
      beats={[
        { at: 0, text: "Two slits split one wave into two." },
        { at: 0.33, text: "The waves overlap and add where they arrive in step, making bright stripes." },
        { at: 0.66, text: "Where they arrive out of step they cancel, making dark stripes." },
      ]}
    >
      {(t, _p, uid) => {
        const baseR = ((t / DURATION) % 1) * 300;
        const incident = Array.from({ length: 5 }, (_, i) => 18 + ((t / DURATION) * 96 + i * 22) % 96);
        return (
          <>
            <defs>
              <clipPath id={`${uid}-ds-clip`}>
                <rect x={112} y={20} width={306} height={236} />
              </clipPath>
            </defs>

            {/* Incoming plane wavefronts */}
            {incident.map((x, i) => (
              <line key={i} x1={x} y1={26} x2={x} y2={246} stroke={C.gold} strokeWidth={1.8} opacity={0.28} />
            ))}

            {/* Slit barrier */}
            <rect x={106} y={22} width={8} height={slitY1 - 6 - 22} fill="rgba(247,243,232,0.6)" />
            <rect x={106} y={slitY1 + 6} width={8} height={slitY2 - slitY1 - 12} fill="rgba(247,243,232,0.6)" />
            <rect x={106} y={slitY2 + 6} width={8} height={246 - (slitY2 + 6)} fill="rgba(247,243,232,0.6)" />

            {/* Circular ripples from each slit */}
            <g clipPath={`url(#${uid}-ds-clip)`}>
              {Array.from({ length: 6 }, (_, k) => {
                const r = (baseR + k * 50) % 300;
                const fade = Math.min(1, r / 14) * Math.min(1, (300 - r) / 45);
                if (r < 2) return null;
                return (
                  <g key={k} opacity={fade}>
                    <circle cx={110} cy={slitY1} r={r} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.42} />
                    <circle cx={110} cy={slitY2} r={r} fill="none" stroke={C.sky} strokeWidth={2} opacity={0.38} />
                  </g>
                );
              })}
            </g>
            <Tag x={92} y={slitY1 - 4} anchor="end" color={C.gold} size={10}>
              S₁
            </Tag>
            <Tag x={92} y={slitY2 + 12} anchor="end" color={C.sky} size={10}>
              S₂
            </Tag>

            {/* Screen */}
            <line x1={420} y1={24} x2={420} y2={248} stroke="rgba(247,243,232,0.55)" strokeWidth={3} />
            <Tag x={420} y={18} anchor="middle" color={C.muted} size={9}>
              screen
            </Tag>
            {FRINGE_CENTERS.map((f, i) => (
              <g key={i} opacity={clamp(f.y - 26, 0, 12) / 12}>
                <rect
                  x={426}
                  y={f.y - 8}
                  width={26}
                  height={16}
                  rx={5}
                  fill={C.gold}
                  opacity={0.25 + 0.75 * f.strength}
                />
                <Glow x={432} y={f.y} r={16} color="gold" opacity={0.35 * f.strength} uid={uid} />
              </g>
            ))}

            <Tag x={22} y={28} color={C.gold} size={11}>
              bright: Δ = nλ
            </Tag>
            <Tag x={466} y={28} anchor="end" color={C.muted} size={10}>
              one colour of light
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 28. RippleTank — two point sources and an interference field        */
/* ------------------------------------------------------------------ */

const RIPPLE_S1 = { x: 88, y: 118 };
const RIPPLE_S2 = { x: 88, y: 162 };
const RIPPLE_LAMBDA = 26;
const RIPPLE_DOTS = (() => {
  const dots: { x: number; y: number; i: number }[] = [];
  for (let col = 0; col < 17; col++) {
    const x = 84 + col * 22;
    for (let row = 0; row < 11; row++) {
      const y = 26 + row * 22;
      const r1 = Math.hypot(x - RIPPLE_S1.x, y - RIPPLE_S1.y);
      const r2 = Math.hypot(x - RIPPLE_S2.x, y - RIPPLE_S2.y);
      const i = Math.cos((Math.PI * (r2 - r1)) / RIPPLE_LAMBDA) ** 2;
      if (x > 96 || Math.abs(y - 140) > 30) dots.push({ x, y, i });
    }
  }
  return dots;
})();

function InterferenceDots() {
  return (
    <g>
      {RIPPLE_DOTS.map((d, k) => (
        <circle key={k} cx={d.x} cy={d.y} r={1.5 + 2.4 * d.i} fill={C.gold} opacity={0.08 + 0.72 * d.i} />
      ))}
    </g>
  );
}

export function RippleTank() {
  const DURATION = 10;
  return (
    <ManimStage
      label="Two point sources sending out ripples and building a stationary pattern of bright and dark interference lines."
      duration={DURATION}
      beats={[
        { at: 0, text: "Two tiny sources send out ripples, like two stones dropped in a pond." },
        { at: 0.34, text: "Where crests meet crests, waves add: bright. Where crest meets trough, they cancel: dark." },
        { at: 0.68, text: "The bright paths have a whole-number path difference: Δ = nλ." },
      ]}
    >
      {(t, _p, uid) => {
        const baseR = ((t / DURATION) % 1) * 9 * RIPPLE_LAMBDA;
        return (
          <>
            <InterferenceDots />

            {/* Expanding ring ripples from both sources */}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => {
              const r = baseR + k * RIPPLE_LAMBDA;
              const fade = Math.min(1, r / 20) * Math.max(0, 1 - r / 390);
              if (fade <= 0.01) return null;
              return (
                <g key={k} opacity={fade * 0.55}>
                  <circle cx={RIPPLE_S1.x} cy={RIPPLE_S1.y} r={r} fill="none" stroke={C.gold} strokeWidth={1.5} />
                  <circle cx={RIPPLE_S2.x} cy={RIPPLE_S2.y} r={r} fill="none" stroke={C.sky} strokeWidth={1.5} />
                </g>
              );
            })}

            <Glow x={RIPPLE_S1.x} y={RIPPLE_S1.y} r={18} color="gold" opacity={0.7} uid={uid} />
            <circle cx={RIPPLE_S1.x} cy={RIPPLE_S1.y} r={5} fill={C.gold} />
            <Glow x={RIPPLE_S2.x} y={RIPPLE_S2.y} r={18} color="sky" opacity={0.7} uid={uid} />
            <circle cx={RIPPLE_S2.x} cy={RIPPLE_S2.y} r={5} fill={C.sky} />
            <Tag x={70} y={RIPPLE_S1.y + 4} anchor="end" color={C.gold} size={10}>
              S₁
            </Tag>
            <Tag x={70} y={RIPPLE_S2.y + 4} anchor="end" color={C.sky} size={10}>
              S₂
            </Tag>

            <Tag x={22} y={28} color={C.gold} size={10}>
              bright lines: in step (Δ = nλ)
            </Tag>
            <Tag x={466} y={28} anchor="end" color={C.muted} size={10}>
              dark lines: out of step
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 29. SingleSlit — diffraction through one narrow opening             */
/* ------------------------------------------------------------------ */

const SLIT_X = 122;
const SLIT_Y = 136;
const SLIT_D = 300; // distance from slit to screen for the intensity profile
const SLIT_LAMBDA = 12;

function slitIntensity(y: number, a: number): number {
  const sinTheta = (y - SLIT_Y) / SLIT_D;
  const beta = (Math.PI * a * sinTheta) / SLIT_LAMBDA;
  if (Math.abs(beta) < 1e-6) return 1;
  const v = Math.sin(beta) / beta;
  return v * v;
}

export function SingleSlit() {
  const DURATION = 9;
  return (
    <ManimStage
      label="Waves passing through a slit whose width changes, showing the spreading pattern and the intensity on a screen."
      duration={DURATION}
      beats={[
        { at: 0, text: "Waves pass through a narrow slit and spread out in a fan." },
        { at: 0.34, text: "Make the slit narrower, and the bright pattern spreads wider." },
        { at: 0.68, text: "The dark bands sit where a sin θ = nλ." },
      ]}
    >
      {(t, _p, uid) => {
        const p = t / DURATION;
        const breathe07 = 0.5 - 0.5 * Math.cos(TAU * p);
        const a = 40 + 34 * breathe07;
        const half = a / 2;
        const sinTheta = Math.min(0.85, SLIT_LAMBDA / a);
        const theta = Math.asin(sinTheta);
        const halfWidth = SLIT_D * Math.tan(theta);
        const arcRadii = [58, 98, 138, 178, 218, 258, 298];
        const offset = ((t / DURATION) % 1) * 40;

        // Live intensity profile on the screen
        const profilePts: string[] = [];
        for (let i = 0; i <= 70; i++) {
          const y = 22 + (i / 70) * 228;
          const I = slitIntensity(y, a);
          profilePts.push(`${i === 0 ? "M" : "L"}${(426 + 44 * I).toFixed(1)} ${y.toFixed(1)}`);
        }
        const profilePath = profilePts.join(" ") + ` L426 250 L426 22 Z`;

        const incident = Array.from({ length: 5 }, (_, i) => 12 + ((t / DURATION) * 102 + i * 20.4) % 102);
        return (
          <>
            <defs>
              <clipPath id={`${uid}-sl-clip`}>
                <rect x={126} y={16} width={294} height={238} />
              </clipPath>
            </defs>

            {/* Incoming plane waves */}
            {incident.map((x, i) => (
              <line key={i} x1={x} y1={24} x2={x} y2={248} stroke={C.gold} strokeWidth={1.7} opacity={0.25} />
            ))}

            {/* Barrier with slit */}
            <rect x={SLIT_X - 4} y={22} width={8} height={SLIT_Y - half - 22} fill="rgba(247,243,232,0.6)" />
            <rect x={SLIT_X - 4} y={SLIT_Y + half} width={8} height={248 - (SLIT_Y + half)} fill="rgba(247,243,232,0.6)" />

            {/* Spread of the central bright beam */}
            <g clipPath={`url(#${uid}-sl-clip)`}>
              {arcRadii.map((r0, k) => {
                const r = ((r0 + offset) % 300) + 14;
                const xA = SLIT_X + r * Math.cos(theta);
                const yA = SLIT_Y - r * Math.sin(theta);
                const yB = SLIT_Y + r * Math.sin(theta);
                return (
                  <path
                    key={k}
                    d={`M${xA.toFixed(1)} ${yA.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${xA.toFixed(1)} ${yB.toFixed(1)}`}
                    fill="none"
                    stroke={C.gold}
                    strokeWidth={1.8}
                    opacity={0.42}
                  />
                );
              })}
              {/* First-minimum boundary lines */}
              <line
                x1={SLIT_X}
                y1={SLIT_Y}
                x2={426}
                y2={SLIT_Y - halfWidth}
                stroke={C.coral}
                strokeWidth={1.5}
                strokeDasharray="5 5"
                opacity={0.65}
              />
              <line
                x1={SLIT_X}
                y1={SLIT_Y}
                x2={426}
                y2={SLIT_Y + halfWidth}
                stroke={C.coral}
                strokeWidth={1.5}
                strokeDasharray="5 5"
                opacity={0.65}
              />
            </g>

            <Tag x={SLIT_X} y={26} anchor="middle" color={C.muted} size={9}>
              slit
            </Tag>
            <Tag x={20} y={252} color={C.muted} size={9}>
              light →
            </Tag>

            {/* Screen + intensity profile */}
            <line x1={422} y1={22} x2={422} y2={250} stroke="rgba(247,243,232,0.5)" strokeWidth={3} />
            <path d={profilePath} fill="rgba(255,210,63,0.35)" stroke={C.gold} strokeWidth={2} />
            <Glow x={424} y={SLIT_Y} r={18} color="gold" opacity={0.5} uid={uid} />
            <Tag x={452} y={252} anchor="middle" color={C.muted} size={9}>
              screen
            </Tag>

            <Tag x={22} y={28} color={C.gold} size={11}>
              a sin θ = nλ
            </Tag>
            <Tag x={466} y={28} anchor="end" color={C.coral} size={11}>
              dark at θ₁ = {((theta * 180) / Math.PI).toFixed(0)}°
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 30 & 31. PolarisedWave and PolariserFilter                          */
/* ------------------------------------------------------------------ */

const WAVE_Y = 136;
const WAVE_K = TAU / 76;

function transversePoint(x: number, x0: number, amp: number, alpha: number, phase: number): Pt {
  const s = Math.sin(phase - (x - x0) * WAVE_K);
  const yv = amp * Math.cos(alpha) * s;
  const zh = amp * Math.sin(alpha) * s;
  return { x: x + 0.45 * zh, y: WAVE_Y - yv + 0.22 * zh };
}

function transversePath(x0: number, x1: number, amp: number, alpha: number, phase: number): string {
  let d = "";
  const n = 48;
  for (let i = 0; i <= n; i++) {
    const x = lerp(x0, x1, i / n);
    const pt = transversePoint(x, x0, amp, alpha, phase);
    d += `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}${i < n ? " " : ""}`;
  }
  return d;
}

function FilterDisc({
  cx,
  theta,
  label,
}: {
  cx: number;
  theta: number;
  label: string;
}) {
  const dx = Math.sin(theta) * 34;
  const dy = -Math.cos(theta) * 34;
  const px = Math.cos(theta) * 9;
  const py = Math.sin(theta) * 9;
  return (
    <g>
      <circle cx={cx} cy={WAVE_Y} r={42} fill="rgba(12,20,46,0.72)" stroke="rgba(247,243,232,0.4)" strokeWidth={2} />
      {[-1, 1].map((s) => (
        <line
          key={s}
          x1={cx + s * px - dx * 0.78}
          y1={WAVE_Y + s * py - dy * 0.78}
          x2={cx + s * px + dx * 0.78}
          y2={WAVE_Y + s * py + dy * 0.78}
          stroke={C.gold}
          strokeWidth={1.6}
          opacity={0.4}
          strokeLinecap="round"
        />
      ))}
      <line
        x1={cx - dx}
        y1={WAVE_Y - dy}
        x2={cx + dx}
        y2={WAVE_Y + dy}
        stroke={C.gold}
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      <Tag x={cx} y={WAVE_Y + 60} anchor="middle" color={C.muted} size={10}>
        {label}
      </Tag>
    </g>
  );
}

function PolarScene({ t, uid, variant }: { t: number; uid: string; variant: "intro" | "malus" }) {
  const DURATION = 9;
  const p = t / DURATION;
  const phase = TAU * 1.2 * p;
  const theta = (Math.PI / 2) * (0.5 - 0.5 * Math.cos(TAU * p));
  const cosT = Math.cos(theta);
  const ratio = cosT * cosT;
  const deg = (theta * 180) / Math.PI;
  const alpha = theta;
  const outAmp = 30 * cosT;
  const waveEnd = 438;
  return (
    <>
      {/* Axis */}
      <line x1={30} y1={WAVE_Y} x2={466} y2={WAVE_Y} stroke="rgba(255,255,255,0.18)" strokeWidth={1.4} />

      {variant === "intro" ? (
        <>
          {/* Unpolarised: waves wiggling in several transverse directions */}
          {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((a, i) => (
            <path
              key={i}
              d={transversePath(42, 184, 25, a, phase)}
              fill="none"
              stroke={i % 2 === 0 ? C.gold : C.sky}
              strokeWidth={2.2}
              opacity={0.7}
              strokeLinecap="round"
            />
          ))}
          <Tag x={24} y={30} color={C.gold} size={10}>
            unpolarised: every direction
          </Tag>
          <FilterDisc cx={190} theta={0} label="polariser" />
          {/* Plane-polarised vertical wave */}
          <path d={transversePath(198, 330, 30, 0, phase)} fill="none" stroke={C.gold} strokeWidth={2.8} strokeLinecap="round" />
        </>
      ) : (
        <>
          <Tag x={24} y={30} color={C.gold} size={11}>
            I = I₀ cos²θ
          </Tag>
          <Tag x={24} y={48} color={C.muted} size={9}>
            light is already polarised
          </Tag>
          <path d={transversePath(48, 330, 30, 0, phase)} fill="none" stroke={C.gold} strokeWidth={2.8} strokeLinecap="round" />
        </>
      )}

      <FilterDisc cx={334} theta={theta} label="analyser" />

      {/* Output wave: amplitude = E₀ cos θ along the analyser axis */}
      {outAmp > 1.2 ? (
        <path
          d={transversePath(342, waveEnd, outAmp, alpha, phase)}
          fill="none"
          stroke={C.gold}
          strokeWidth={2.8}
          strokeLinecap="round"
        />
      ) : null}

      {/* Brightness indicator */}
      <Glow x={454} y={WAVE_Y} r={22} color="gold" opacity={0.12 + 0.8 * ratio} uid={uid} />
      <circle cx={454} cy={WAVE_Y} r={8} fill={C.gold} opacity={0.2 + 0.8 * ratio} />
      <Tag x={454} y={WAVE_Y + 24} anchor="middle" color={C.muted} size={9}>
        I
      </Tag>

      <Tag x={466} y={26} anchor="end" color={C.gold} size={12}>
        I / I₀ = {ratio.toFixed(2)}
      </Tag>
      <Tag x={466} y={44} anchor="end" color={C.muted} size={10}>
        θ = {deg.toFixed(0)}°
      </Tag>
    </>
  );
}

export function PolarisedWave() {
  const DURATION = 9;
  return (
    <ManimStage
      label="Unpolarised light with wiggles in every direction becoming plane-polarised, then blocked by a crossed analyser."
      duration={DURATION}
      beats={[
        { at: 0, text: "Ordinary light wiggles in every direction around its path: it is unpolarised." },
        { at: 0.34, text: "A polariser lets only up-down wiggles through. The light is now plane-polarised." },
        { at: 0.68, text: "A second polariser turned sideways blocks it completely — proof that light is a transverse wave." },
      ]}
    >
      {(t, _p, uid) => <PolarScene t={t} uid={uid} variant="intro" />}
    </ManimStage>
  );
}

export function PolariserFilter() {
  const DURATION = 9;
  return (
    <ManimStage
      label="Plane-polarised light passing through a rotating analyser, with transmitted intensity following Malus's law."
      duration={DURATION}
      beats={[
        { at: 0, text: "Unpolarised light loses half its brightness at the first polariser." },
        { at: 0.34, text: "Turn the analyser to angle θ: only the component along its axis gets through." },
        { at: 0.68, text: "So the brightness follows Malus's law: I = I₀ cos²θ. Crossed at 90°, it goes dark." },
      ]}
    >
      {(t, _p, uid) => <PolarScene t={t} uid={uid} variant="malus" />}
    </ManimStage>
  );
}
