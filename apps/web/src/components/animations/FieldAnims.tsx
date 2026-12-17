import {
  Arrow,
  C,
  Glow,
  ManimStage,
  Tag,
  TAU,
  Trail,
  bezierPath,
  breathe,
  clamp,
  cubic,
  lerp,
  smooth,
  trailAlong,
  windowed,
  type Pt,
} from "./stage";

/* ------------------------------------------------------------------ */
/* 11. CoulombForce — force shrinking as charges move apart            */
/* ------------------------------------------------------------------ */

export function CoulombForce() {
  const DURATION = 7;
  return (
    <ManimStage
      label="Two positive charges repelling each other with force arrows that shrink quickly as they move apart."
      duration={DURATION}
      beats={[
        { at: 0, text: "Like charges push each other apart. Opposite charges pull together." },
        { at: 0.34, text: "The push gets weaker very fast as they move apart: F = kq₁q₂/r²." },
        { at: 0.68, text: "Double the distance and the force drops to one quarter." },
      ]}
    >
      {(t, _p, uid) => {
        const sep = 112 + 26 * Math.sin(TAU * (t / DURATION));
        const x1 = 240 - sep / 2;
        const x2 = 240 + sep / 2;
        const y = 135;
        const len = 40 * Math.pow(112 / sep, 2);
        const pulse = 0.5 + 0.5 * Math.sin(TAU * (t / DURATION) * 2);
        return (
          <>
            {/* Dashed distance */}
            <line x1={x1} y1={y} x2={x2} y2={y} stroke="rgba(255,255,255,0.28)" strokeDasharray="4 5" strokeWidth={1.5} />
            <Tag x={240} y={y - 2} anchor="middle" color={C.cream} size={11}>
              r
            </Tag>

            {/* Force arrows */}
            <Arrow x1={x1 - 24} y1={y} x2={x1 - 24 - len} y2={y} color={C.coral} width={4} head={11} />
            <Arrow x1={x2 + 24} y1={y} x2={x2 + 24 + len} y2={y} color={C.coral} width={4} head={11} />
            <Tag x={x1 - 24 - len / 2} y={y + 22} anchor="middle" color={C.coral} size={10}>
              push
            </Tag>
            <Tag x={x2 + 24 + len / 2} y={y + 22} anchor="middle" color={C.coral} size={10}>
              push
            </Tag>

            {/* Charges */}
            <Glow x={x1} y={y} r={38} color="coral" opacity={0.45 + 0.25 * pulse} uid={uid} />
            <circle cx={x1} cy={y} r={22} fill={C.coral} />
            <Tag x={x1} y={y + 7} anchor="middle" color="#101a3a" size={22}>
              +
            </Tag>
            <Glow x={x2} y={y} r={38} color="coral" opacity={0.45 + 0.25 * (1 - pulse)} uid={uid} />
            <circle cx={x2} cy={y} r={22} fill={C.coral} />
            <Tag x={x2} y={y + 7} anchor="middle" color="#101a3a" size={22}>
              +
            </Tag>

            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              F = k q₁ q₂ / r²
            </Tag>
            <Tag x={22} y={26} color={C.muted} size={10}>
              like charges repel
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 12. FieldLines — flowing electric field lines between + and −       */
/* ------------------------------------------------------------------ */

type Curve = [Pt, Pt, Pt, Pt];

const FIELD_CURVES: Curve[] = [
  [
    { x: 176, y: 119 },
    { x: 176, y: 56 },
    { x: 304, y: 56 },
    { x: 304, y: 119 },
  ],
  [
    { x: 176, y: 151 },
    { x: 176, y: 214 },
    { x: 304, y: 214 },
    { x: 304, y: 151 },
  ],
  [
    { x: 190, y: 135 },
    { x: 220, y: 135 },
    { x: 260, y: 135 },
    { x: 290, y: 135 },
  ],
  [
    { x: 164, y: 122 },
    { x: 72, y: 34 },
    { x: 408, y: 34 },
    { x: 316, y: 122 },
  ],
  [
    { x: 164, y: 148 },
    { x: 72, y: 236 },
    { x: 408, y: 236 },
    { x: 316, y: 148 },
  ],
];

export function FieldLines() {
  const DURATION = 8;
  return (
    <ManimStage
      label="Electric field lines flowing smoothly from a positive charge to a negative charge."
      duration={DURATION}
      beats={[
        { at: 0, text: "An electric field is a push that fills the space around a charge." },
        { at: 0.34, text: "Field lines leave a + charge and point towards a − charge." },
        { at: 0.68, text: "Where the lines bunch closer together, the field is stronger." },
      ]}
    >
      {(t, _p, uid) => (
        <>
          {FIELD_CURVES.map((curve, ci) => {
            const [p0, p1, p2, p3] = curve;
            const path = bezierPath(p0, p1, p2, p3);
            return (
              <g key={ci}>
                <path d={path} fill="none" stroke={C.gold} strokeWidth={1.8} opacity={0.28} />
                {[0, 1, 2].map((k) => {
                  const at = (time: number) => {
                    const s = ((((time / DURATION) * 0.9 + k / 3 + ci * 0.11) % 1) + 1) % 1;
                    return cubic(p0, p1, p2, p3, s);
                  };
                  const head = at(t);
                  const trail = trailAlong(at, t, 0.035, 5);
                  return (
                    <g key={k}>
                      <Trail points={trail} fill={C.gold} r={3.4} opacity={0.5} />
                      <circle cx={head.x} cy={head.y} r={3.2} fill={C.gold} />
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Charges */}
          <Glow x={170} y={135} r={42} color="coral" opacity={0.6} uid={uid} />
          <circle cx={170} cy={135} r={20} fill={C.coral} />
          <Tag x={170} y={142} anchor="middle" color="#101a3a" size={21}>
            +
          </Tag>
          <Glow x={310} y={135} r={42} color="sky" opacity={0.6} uid={uid} />
          <circle cx={310} cy={135} r={20} fill={C.sky} />
          <Tag x={310} y={142} anchor="middle" color="#101a3a" size={23}>
            −
          </Tag>

          <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
            field lines go + → −
          </Tag>
        </>
      )}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 13. FluxSurface — closed surface breathing around a charge          */
/* ------------------------------------------------------------------ */

export function FluxSurface() {
  const DURATION = 9;
  return (
    <ManimStage
      label="Field lines from an enclosed positive charge crossing a growing and shrinking closed surface, with flux unchanged."
      duration={DURATION}
      beats={[
        { at: 0, text: "Imagine a balloon around a charge: every field line leaving the charge must cross it." },
        { at: 0.34, text: "Make the balloon bigger: the field gets weaker, but the surface area grows by the same factor." },
        { at: 0.68, text: "The two effects cancel. The total flux depends only on the charge inside: Φ = q/ε₀." },
      ]}
    >
      {(t, _p, uid) => {
        const cx = 230;
        const cy = 135;
        const grow = breathe(t, DURATION);
        const rSurf = 58 + 38 * grow;
        const squash = 0.72;
        const angles = Array.from({ length: 12 }, (_, i) => (i * TAU) / 12);
        const atRadius = (time: number, a: number, offset: number): Pt => {
          const s = ((((time / DURATION) * 1.05 + offset) % 1) + 1) % 1;
          const rr = 18 + s * 148;
          return { x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr * squash };
        };
        return (
          <>
            {/* Radial field lines + comets */}
            {angles.map((a, i) => {
              const outer = { x: cx + Math.cos(a) * 166, y: cy + Math.sin(a) * 166 * squash };
              const inner = { x: cx + Math.cos(a) * 18, y: cy + Math.sin(a) * 18 * squash };
              const offset = i / 12;
              const head = atRadius(t, a, offset);
              const trail = trailAlong((time) => atRadius(time, a, offset), t, 0.045, 5);
              const cross = { x: cx + Math.cos(a) * rSurf, y: cy + Math.sin(a) * rSurf * squash };
              return (
                <g key={i}>
                  <line x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} stroke={C.gold} strokeWidth={1.6} opacity={0.22} />
                  <Trail points={trail} fill={C.gold} r={3.4} opacity={0.5} />
                  <circle cx={head.x} cy={head.y} r={3.2} fill={C.gold} />
                  <circle cx={cross.x} cy={cross.y} r={3.6} fill={C.sky} opacity={0.85} />
                </g>
              );
            })}

            {/* Closed surface */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={rSurf}
              ry={rSurf * squash}
              fill="rgba(90,182,255,0.09)"
              stroke={C.sky}
              strokeWidth={2.6}
            />
            <Tag x={cx} y={34} anchor="middle" color={C.sky} size={10}>
              imaginary closed surface
            </Tag>

            {/* Charge */}
            <Glow x={cx} y={cy} r={32} color="coral" opacity={0.65} uid={uid} />
            <circle cx={cx} cy={cy} r={16} fill={C.coral} />
            <Tag x={cx} y={cy + 6} anchor="middle" color="#101a3a" size={17}>
              +
            </Tag>

            <Tag x={22} y={28} color={C.gold} size={11}>
              q inside = +2 nC
            </Tag>
            <Tag x={466} y={28} anchor="end" color={C.mint} size={11}>
              Φ = q/ε₀ (same!)
            </Tag>
            <Tag x={466} y={252} anchor="end" color={C.muted} size={10}>
              surface area × 4 → field ÷ 4
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 14. PotentialHill — positive charge rolling from high V to low V    */
/* ------------------------------------------------------------------ */

const hillY = (x: number) => 205 - 135 * (0.5 - 0.5 * Math.cos((Math.PI * (x - 70)) / 340));

function hillPath(): string {
  let d = "";
  for (let i = 0; i <= 60; i++) {
    const x = 70 + (i / 60) * 340;
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${hillY(x).toFixed(1)}${i < 60 ? " " : ""}`;
  }
  return d;
}

const HILL_PATH = hillPath();

export function PotentialHill() {
  const DURATION = 7;
  return (
    <ManimStage
      label="A positive test charge rolling smoothly down a potential hill from high to low potential."
      duration={DURATION}
      beats={[
        { at: 0, text: "Potential is like height. A positive charge feels pushed downhill, from high V to low V." },
        { at: 0.34, text: "Pushing it uphill takes work; letting it roll downhill releases energy." },
        { at: 0.68, text: "The voltage difference tells you the energy per coulomb: V = W/q." },
      ]}
    >
      {(t, _p, uid) => {
        const u = clamp((t / DURATION - 0.08) / 0.68);
        const roll = Math.pow(u, 1.35);
        const bx = 360 - 230 * roll;
        const by = hillY(bx) - 15;
        const fadeIn = smooth(clamp(t / 0.4));
        const fadeOut = 1 - smooth(clamp((t - DURATION * 0.84) / (DURATION * 0.12)));
        const vis = fadeIn * fadeOut;
        const trailPts: Pt[] = Array.from({ length: 6 }, (_, i) => {
          const uu = clamp((u - (i + 1) * 0.035) / 1);
          const xx = 360 - 230 * Math.pow(uu, 1.35);
          return { x: xx, y: hillY(xx) - 15 };
        });
        const arrows = [330, 260, 190].map((x) => {
          const slope = (hillY(x + 6) - hillY(x - 6)) / 12;
          const len = 26;
          const norm = Math.hypot(1, slope);
          return { x, y: hillY(x) - 4, dx: (-1 / norm) * len, dy: (-slope / norm) * len };
        });
        return (
          <>
            {/* Hill fill + curve */}
            <path d={`${HILL_PATH} L410 228 L70 228 Z`} fill="rgba(255,210,63,0.08)" />
            <path d={HILL_PATH} fill="none" stroke={C.gold} strokeWidth={5} strokeLinecap="round" />
            <line x1={58} y1={228} x2={448} y2={228} stroke="rgba(255,255,255,0.16)" strokeWidth={1.4} />

            {/* Downhill direction arrows */}
            {arrows.map((a, i) => (
              <Arrow
                key={i}
                x1={a.x}
                y1={a.y}
                x2={a.x + a.dx}
                y2={a.y + a.dy}
                color={C.coral}
                width={2.2}
                head={7}
                opacity={0.55}
              />
            ))}

            {/* Labels */}
            <Tag x={410} y={58} anchor="end" color={C.gold} size={11}>
              high V
            </Tag>
            <Tag x={70} y={246} color={C.muted} size={11}>
              low V
            </Tag>
            <Tag x={172} y={58} anchor="middle" color={C.coral} size={10} opacity={0.85}>
              downhill = easy
            </Tag>

            {/* Rolling charge */}
            <g opacity={vis}>
              <Trail points={trailPts} fill={C.gold} r={5} opacity={0.45} />
              <Glow x={bx} y={by} r={30} color="gold" opacity={0.7} uid={uid} />
              <circle cx={bx} cy={by} r={14} fill={C.gold} stroke="#0b1020" strokeWidth={2.5} />
              <Tag x={bx} y={by + 4} anchor="middle" color="#101a3a" size={11}>
                +q
              </Tag>
            </g>

            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              V = W / q
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 15. Equipotential — rings of constant voltage                       */
/* ------------------------------------------------------------------ */

const RING_RADII = [40, 72, 104, 136];

export function Equipotential() {
  const DURATION = 8;
  return (
    <ManimStage
      label="A positive test charge sliding around an equipotential ring while the field arrows point straight across the rings."
      duration={DURATION}
      beats={[
        { at: 0, text: "Around a charge, voltage is like height on a hill." },
        { at: 0.34, text: "Each dashed ring is at one voltage: an equipotential surface." },
        { at: 0.68, text: "Slide along a ring and you do no work. The field always points straight across the rings." },
      ]}
    >
      {(t, _p, uid) => {
        const cx = 176;
        const cy = 135;
        const ringR = 72;
        const at = (time: number): Pt => {
          const a = -TAU * (time / DURATION);
          return { x: cx + Math.cos(a) * ringR, y: cy + Math.sin(a) * ringR };
        };
        const head = at(t);
        const trail = trailAlong(at, t, 0.045, 14);
        return (
          <>
            {/* Field arrows */}
            {Array.from({ length: 6 }, (_, i) => {
              const a = (i * TAU) / 6 + 0.25;
              return (
                <Arrow
                  key={i}
                  x1={cx + Math.cos(a) * 26}
                  y1={cy + Math.sin(a) * 26}
                  x2={cx + Math.cos(a) * 146}
                  y2={cy + Math.sin(a) * 146}
                  color={C.gold}
                  width={2.2}
                  head={8}
                  opacity={0.38}
                />
              );
            })}

            {/* Equipotential rings */}
            {RING_RADII.map((r, i) => (
              <g key={r}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="none"
                  stroke={i === 1 ? C.sky : "rgba(154,166,196,0.55)"}
                  strokeWidth={i === 1 ? 2.4 : 1.5}
                  strokeDasharray="3 6"
                  opacity={i === 1 ? 0.95 : 0.75}
                />
                <Tag
                  x={cx + Math.cos(-Math.PI / 4) * (r - 12)}
                  y={cy + Math.sin(-Math.PI / 4) * (r - 12) + 4}
                  anchor="start"
                  color={C.muted}
                  size={9}
                >
                  {`+${4 - i} V`}
                </Tag>
              </g>
            ))}

            {/* Charge */}
            <Glow x={cx} y={cy} r={28} color="coral" opacity={0.65} uid={uid} />
            <circle cx={cx} cy={cy} r={15} fill={C.coral} />
            <Tag x={cx} y={cy + 6} anchor="middle" color="#101a3a" size={17}>
              +
            </Tag>

            {/* Moving test charge */}
            <Trail points={trail} fill={C.gold} r={5} opacity={0.5} />
            <Glow x={head.x} y={head.y} r={20} color="gold" opacity={0.7} uid={uid} />
            <circle cx={head.x} cy={head.y} r={8} fill={C.gold} stroke="#0b1020" strokeWidth={2} />
            <Tag x={head.x} y={head.y + 4} anchor="middle" color="#101a3a" size={9}>
              +
            </Tag>

            {/* Side explainer */}
            <Tag x={332} y={68} color={C.sky} size={10}>
              blue ring: same V
            </Tag>
            <Tag x={332} y={88} color={C.cream} size={10} opacity={0.85}>
              sliding along it: W = 0
            </Tag>
            <Arrow x1={332} y1={128} x2={372} y2={128} color={C.gold} width={2.4} head={8} />
            <Tag x={380} y={132} color={C.gold} size={10}>
              E
            </Tag>
            <Tag x={332} y={150} color={C.muted} size={10}>
              E points straight
            </Tag>
            <Tag x={332} y={166} color={C.muted} size={10}>
              across the rings
            </Tag>

            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              equipotential surface
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 16. MagneticField — field loops and a gliding compass probe         */
/* ------------------------------------------------------------------ */

const MAG_LOOPS = [
  { rx: 96, ry: 46 },
  { rx: 148, ry: 78 },
  { rx: 200, ry: 112 },
];

export function MagneticField() {
  const DURATION = 9;
  return (
    <ManimStage
      label="A bar magnet with looping field lines flowing from north to south and a compass needle following the field."
      duration={DURATION}
      beats={[
        { at: 0, text: "Every magnet has a north pole and a south pole." },
        { at: 0.34, text: "Outside the magnet, field lines loop from N to S." },
        { at: 0.68, text: "A compass needle simply turns to point along the field line at its tip." },
      ]}
    >
      {(t, _p, uid) => {
        const cx = 240;
        const cy = 135;
        const probeLoop = MAG_LOOPS[1] ?? { rx: 148, ry: 78 };
        const probeU = (t / DURATION) % 1; // 0 at N side → 1 at S side, over the top
        const probe = {
          x: cx + probeLoop.rx * Math.cos(Math.PI * probeU),
          y: cy - probeLoop.ry * Math.sin(Math.PI * probeU),
        };
        const tanX = -probeLoop.rx * Math.sin(Math.PI * probeU);
        const tanY = -probeLoop.ry * Math.cos(Math.PI * probeU);
        const needleAngle = (Math.atan2(tanY, tanX) * 180) / Math.PI;
        const probeFade = clamp(probeU / 0.05) * clamp((1 - probeU) / 0.05);
        return (
          <>
            {/* Field loop arcs (top and bottom both run N → S) */}
            {MAG_LOOPS.map((loop, li) => {
              const topPts = Array.from({ length: 25 }, (_, i) => {
                const u = i / 24;
                return `${i === 0 ? "M" : "L"}${(cx + loop.rx * Math.cos(Math.PI * u)).toFixed(1)} ${(cy - loop.ry * Math.sin(Math.PI * u)).toFixed(1)}`;
              }).join(" ");
              const botPts = Array.from({ length: 25 }, (_, i) => {
                const u = i / 24;
                return `${i === 0 ? "M" : "L"}${(cx + loop.rx * Math.cos(Math.PI * u)).toFixed(1)} ${(cy + loop.ry * Math.sin(Math.PI * u)).toFixed(1)}`;
              }).join(" ");
              const arcs = [
                { d: topPts, ySign: -1 },
                { d: botPts, ySign: 1 },
              ];
              return (
                <g key={li}>
                  {arcs.map((arc, ai) => (
                    <path
                      key={ai}
                      d={arc.d}
                      fill="none"
                      stroke={C.gold}
                      strokeWidth={1.7}
                      opacity={li === 0 ? 0.36 : 0.24}
                    />
                  ))}
                  {arcs.map((arc, ai) =>
                    Array.from({ length: 2 }, (_, k) => {
                      const at = (time: number): Pt => {
                        const u = ((((time / DURATION) * 0.7 + k / 2 + li * 0.17 + ai * 0.09) % 1) + 1) % 1;
                        return {
                          x: cx + loop.rx * Math.cos(Math.PI * u),
                          y: cy + arc.ySign * loop.ry * Math.sin(Math.PI * u),
                        };
                      };
                      const head = at(t);
                      const trail = trailAlong(at, t, 0.04, 4);
                      return (
                        <g key={`${ai}-${k}`}>
                          <Trail points={trail} fill={C.gold} r={3} opacity={0.45} />
                          <circle cx={head.x} cy={head.y} r={2.8} fill={C.gold} />
                        </g>
                      );
                    }),
                  )}
                </g>
              );
            })}

            {/* Magnet */}
            <Glow x={240} y={135} r={54} color="gold" opacity={0.18} uid={uid} />
            <rect x={206} y={122} width={34} height={26} rx={5} fill={C.sky} />
            <rect x={240} y={122} width={34} height={26} rx={5} fill={C.coral} />
            <Tag x={223} y={139} anchor="middle" color="#101a3a" size={14}>
              S
            </Tag>
            <Tag x={257} y={139} anchor="middle" color="#101a3a" size={14}>
              N
            </Tag>

            {/* Moving compass probe on the middle loop */}
            <g opacity={probeFade}>
              <circle cx={probe.x} cy={probe.y} r={12} fill="#101a3a" stroke="rgba(247,243,232,0.6)" strokeWidth={1.8} />
              <g transform={`translate(${probe.x} ${probe.y}) rotate(${needleAngle.toFixed(1)})`}>
                <line x1={-8} y1={0} x2={7} y2={0} stroke={C.cream} strokeWidth={2} strokeLinecap="round" />
                <polygon points="10,0 4,-3.5 4,3.5" fill={C.coral} />
              </g>
            </g>

            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              field lines: N → S outside
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 17. DipoleField — bar magnet dipole loops with flowing comets       */
/* ------------------------------------------------------------------ */

const DIPOLE_LOOPS = [
  { rx: 78, ry: 38 },
  { rx: 116, ry: 56 },
  { rx: 154, ry: 74 },
  { rx: 192, ry: 92 },
];

export function DipoleField() {
  const DURATION = 9;
  return (
    <ManimStage
      label="A bar magnet dipole with field lines looping from north to south and flowing markers."
      duration={DURATION}
      beats={[
        { at: 0, text: "A bar magnet is a tiny dipole: a north pole and a south pole close together." },
        { at: 0.34, text: "Its field lines loop from N to S, and they crowd together near the poles." },
        { at: 0.68, text: "Far away the field fades quickly as 1/r³: twice as far means eight times weaker." },
      ]}
    >
      {(t, _p, uid) => {
        const cx = 240;
        const cy = 135;
        return (
          <>
            {/* Loops (top and bottom halves both flow N → S) */}
            {DIPOLE_LOOPS.map((loop, li) => (
              <g key={li}>
                {[-1, 1].map((ys) => {
                  const pts = Array.from({ length: 28 }, (_, i) => {
                    const u = i / 27;
                    return `${i === 0 ? "M" : "L"}${(cx + loop.rx * Math.cos(Math.PI * u)).toFixed(1)} ${(cy + ys * loop.ry * Math.sin(Math.PI * u)).toFixed(1)}`;
                  }).join(" ");
                  return <path key={ys} d={pts} fill="none" stroke={C.gold} strokeWidth={1.7} opacity={li < 2 ? 0.34 : 0.22} />;
                })}
                {[-1, 1].map((ys) =>
                  [0, 1, 2].map((k) => {
                    const at = (time: number): Pt => {
                      const u = ((((time / DURATION) * 0.72 + k / 3 + li * 0.13 + (ys > 0 ? 0.07 : 0)) % 1) + 1) % 1;
                      return {
                        x: cx + loop.rx * Math.cos(Math.PI * u),
                        y: cy + ys * loop.ry * Math.sin(Math.PI * u),
                      };
                    };
                    const head = at(t);
                    const trail = trailAlong(at, t, 0.04, 5);
                    return (
                      <g key={`${ys}-${k}`}>
                        <Trail points={trail} fill={C.gold} r={3.2} opacity={0.45} />
                        <circle cx={head.x} cy={head.y} r={2.8} fill={C.gold} />
                      </g>
                    );
                  }),
                )}
              </g>
            ))}

            {/* Distance reference */}
            <line x1={240} y1={135} x2={410} y2={135} stroke="rgba(255,255,255,0.18)" strokeDasharray="4 5" />
            <Tag x={404} y={128} anchor="end" color={C.muted} size={10}>
              r
            </Tag>
            <circle cx={410} cy={135} r={3} fill={C.sky} />

            {/* Magnet */}
            <Glow x={240} y={135} r={54} color="coral" opacity={0.16} uid={uid} />
            <rect x={210} y={122} width={30} height={26} rx={5} fill={C.sky} />
            <rect x={240} y={122} width={30} height={26} rx={5} fill={C.coral} />
            <Tag x={225} y={139} anchor="middle" color="#101a3a" size={14}>
              S
            </Tag>
            <Tag x={255} y={139} anchor="middle" color="#101a3a" size={14}>
              N
            </Tag>

            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              far away: B ∝ 1/r³
            </Tag>
            <Tag x={22} y={26} color={C.muted} size={10}>
              short bar magnet = dipole
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 18. MagneticDomains — domains swinging into line with a field       */
/* ------------------------------------------------------------------ */

const DOMAIN_ANGLES = [-35, 25, -15, 40, -25, 10, 65, -55, 20, -40, 50, -10];

export function MagneticDomains() {
  const DURATION = 8;
  return (
    <ManimStage
      label="Domains of a ferromagnet pointing randomly, then swinging smoothly into line when a magnetic field is switched on."
      duration={DURATION}
      beats={[
        { at: 0, text: "In iron, tiny regions called domains each act like a little magnet." },
        { at: 0.34, text: "With no field, they point every which way, so their effects cancel." },
        { at: 0.68, text: "Turn on a field and the domains swing into line — suddenly the iron is strongly magnetic." },
      ]}
    >
      {(t, _p, uid) => {
        const T = t / DURATION;
        const on = clamp(windowed(T, 0.24, 0.4) - windowed(T, 0.78, 0.94));
        return (
          <>
            {/* Applied field lines */}
            <g opacity={on}>
              <Arrow x1={74} y1={52} x2={406} y2={52} color={C.gold} width={2.4} head={9} dashed />
              <Arrow x1={74} y1={242} x2={406} y2={242} color={C.gold} width={2.4} head={9} dashed />
            </g>
            <Tag x={22} y={28} color={C.gold} size={11} opacity={0.35 + 0.65 * on}>
              applied field {on > 0.5 ? "ON →" : "off"}
            </Tag>
            <Tag x={466} y={28} anchor="end" color={C.mint} size={11} opacity={0.35 + 0.65 * on}>
              strong magnet
            </Tag>

            {DOMAIN_ANGLES.map((base, i) => {
              const col = i % 4;
              const row = Math.floor(i / 4);
              const x = 96 + col * 74;
              const y = 80 + row * 56;
              const wobble = Math.sin(t * 1.4 + i * 1.7) * 6 * (1 - on);
              const angle = lerp(base + wobble, 0, on);
              const color = on > 0.45 ? C.gold : C.sky;
              return (
                <g key={i}>
                  <rect
                    x={x}
                    y={y}
                    width={58}
                    height={42}
                    rx={10}
                    fill={on > 0.45 ? "rgba(255,210,63,0.12)" : "rgba(90,182,255,0.07)"}
                    stroke={color}
                    strokeOpacity={0.3 + 0.4 * on}
                    strokeWidth={1.6}
                  />
                  <g transform={`translate(${x + 29} ${y + 21}) rotate(${angle.toFixed(1)})`}>
                    <line x1={-13} y1={0} x2={9} y2={0} stroke={color} strokeWidth={3.4} strokeLinecap="round" />
                    <polygon points="15,0 7,-5.5 7,5.5" fill={color} />
                  </g>
                </g>
              );
            })}

            {on > 0.05 ? (
              <Glow x={240} y={150} r={140} color="gold" opacity={0.18 * on} uid={uid} />
            ) : null}
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 19. HysteresisLoop — B–H loop traced by a glowing marker            */
/* ------------------------------------------------------------------ */

const HYST_K = 3.2;
const HYST_HC = 0.38;
const hystB = (h: number, branch: "up" | "down") => Math.tanh(HYST_K * (h + (branch === "up" ? HYST_HC : -HYST_HC)));
const hystPos = (h: number, b: number): Pt => ({ x: 240 + 150 * h, y: 140 - 85 * b });

function hysteresisPath(): string {
  const upper = Array.from({ length: 41 }, (_, i) => {
    const h = -1 + i / 20;
    return hystPos(h, hystB(h, "up"));
  });
  const lower = Array.from({ length: 41 }, (_, i) => {
    const h = 1 - i / 20;
    return hystPos(h, hystB(h, "down"));
  });
  return [...upper, ...lower].map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(" ");
}

const HYST_PATH = hysteresisPath();

export function HysteresisLoop() {
  const DURATION = 9;
  return (
    <ManimStage
      label="A glowing marker tracing a magnetic hysteresis loop on B and H axes, showing retentivity and coercivity."
      duration={DURATION}
      beats={[
        { at: 0, text: "Raise the field and iron magnetises strongly until it saturates." },
        { at: 0.34, text: "Lower the field: the magnetisation does NOT retrace the same path." },
        { at: 0.68, text: "It keeps some magnetism (retentivity) and needs a reverse field (coercivity) to erase it." },
      ]}
    >
      {(t, _p, uid) => {
        // hystAt uses a fixed 9 s loop; keep in step with DURATION.
        const at = (time: number) => {
          const p = ((((time / DURATION) % 1) + 1) % 1) * 1;
          if (p < 0.5) {
            const h = 1 - 4 * p;
            return hystPos(h, hystB(h, "up"));
          }
          const u = (p - 0.5) / 0.5;
          const h = -1 + 2 * u;
          return hystPos(h, hystB(h, "down"));
        };
        const head = at(t);
        const trail = trailAlong(at, t, 0.03, 14);
        const yRem = 140 - 85 * Math.tanh(HYST_K * HYST_HC);
        const xCoer = 240 - 150 * HYST_HC;
        return (
          <>
            {/* Axes */}
            <Arrow x1={52} y1={140} x2={444} y2={140} color="rgba(255,255,255,0.35)" width={1.6} head={8} />
            <Arrow x1={240} y1={246} x2={240} y2={36} color="rgba(255,255,255,0.35)" width={1.6} head={8} />
            <Tag x={444} y={158} anchor="end" color={C.muted} size={10}>
              H (applied field) →
            </Tag>
            <Tag x={252} y={44} color={C.muted} size={10}>
              B (magnetisation)
            </Tag>
            <Tag x={228} y={154} anchor="end" color={C.muted} size={10}>
              0
            </Tag>

            {/* Loop */}
            <path d={HYST_PATH} fill="none" stroke={C.gold} strokeWidth={2.4} opacity={0.45} strokeLinejoin="round" />

            {/* Retentivity + coercivity markers */}
            <line x1={240} y1={yRem} x2={358} y2={yRem} stroke="rgba(90,182,255,0.35)" strokeDasharray="3 5" />
            <circle cx={240} cy={yRem} r={4} fill={C.sky} />
            <Tag x={362} y={yRem + 4} color={C.sky} size={10}>
              retentivity
            </Tag>
            <line x1={xCoer} y1={140} x2={xCoer} y2={54} stroke="rgba(255,113,104,0.35)" strokeDasharray="3 5" />
            <circle cx={xCoer} cy={140} r={4} fill={C.coral} />
            <Tag x={xCoer} y={50} anchor="middle" color={C.coral} size={10}>
              coercivity
            </Tag>

            {/* Marker comet */}
            <Trail points={trail} fill={C.gold} r={5} opacity={0.5} />
            <Glow x={head.x} y={head.y} r={22} color="gold" opacity={0.75} uid={uid} />
            <circle cx={head.x} cy={head.y} r={6} fill={C.cream} stroke={C.gold} strokeWidth={2.5} />

            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              area inside loop = heat lost
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 20. ChargeDeflect — magnetic force turns a charge into a circle     */
/* ------------------------------------------------------------------ */

export function ChargeDeflect() {
  const DURATION = 8;
  const cx = 240;
  const cy = 135;
  const R = 62;
  return (
    <ManimStage
      label="A positive charge moving in a circle inside a magnetic field, with velocity tangent and magnetic force pointing to the centre."
      duration={DURATION}
      beats={[
        { at: 0, text: "A magnetic field into the page pushes a moving positive charge sideways." },
        { at: 0.34, text: "The push is always perpendicular to the velocity, so it changes direction, not speed." },
        { at: 0.68, text: "So the charge curls into a perfect circle: qvB = mv²/r gives r = mv/qB." },
      ]}
    >
      {(t, _p, uid) => {
        const phi = TAU * (t / DURATION);
        const px = cx + R * Math.cos(phi);
        const py = cy - R * Math.sin(phi);
        const vx = -Math.sin(phi);
        const vy = -Math.cos(phi);
        const fx = -Math.cos(phi);
        const fy = Math.sin(phi);
        const at = (time: number): Pt => {
          const a = TAU * (time / DURATION);
          return { x: cx + R * Math.cos(a), y: cy - R * Math.sin(a) };
        };
        const trail = trailAlong(at, t, 0.035, 16);
        const marks = Array.from({ length: 6 * 4 }, (_, i) => ({
          x: 56 + (i % 6) * 72,
          y: 58 + Math.floor(i / 6) * 52,
        }));
        return (
          <>
            {/* B into page symbols */}
            {marks.map((m, i) => (
              <g key={i} opacity={0.3} stroke={C.sky} strokeWidth={1.4} fill="none">
                <circle cx={m.x} cy={m.y} r={6.5} />
                <path d={`M${m.x - 4} ${m.y - 4} L${m.x + 4} ${m.y + 4} M${m.x + 4} ${m.y - 4} L${m.x - 4} ${m.y + 4}`} />
              </g>
            ))}

            {/* Orbit */}
            <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.gold} strokeWidth={1.8} strokeDasharray="5 7" opacity={0.35} />
            <line x1={cx} y1={cy} x2={px} y2={py} stroke="rgba(90,182,255,0.35)" strokeDasharray="3 5" strokeWidth={1.4} />

            {/* Trails + charge */}
            <Trail points={trail} fill={C.gold} r={4.6} opacity={0.55} />
            <Glow x={px} y={py} r={24} color="gold" opacity={0.75} uid={uid} />
            <circle cx={px} cy={py} r={10} fill={C.gold} stroke="#0b1020" strokeWidth={2} />
            <Tag x={px} y={py + 4} anchor="middle" color="#101a3a" size={12}>
              +
            </Tag>

            {/* Velocity + force arrows */}
            <Arrow x1={px} y1={py} x2={px + vx * 44} y2={py + vy * 44} color={C.gold} width={3.2} head={9} />
            <Tag x={px + vx * 52} y={py + vy * 52 + 4} anchor="middle" color={C.gold} size={10}>
              v
            </Tag>
            <Arrow x1={px} y1={py} x2={px + fx * 34} y2={py + fy * 34} color={C.coral} width={3.2} head={9} />
            <Tag x={cx} y={cy + 4} anchor="middle" color={C.muted} size={9}>
              F
            </Tag>

            <Tag x={22} y={26} color={C.gold} size={10}>
              v: speed stays the same
            </Tag>
            <Tag x={22} y={44} color={C.coral} size={10}>
              F: always towards centre
            </Tag>
            <Tag x={466} y={26} anchor="end" color={C.sky} size={11}>
              B is into the page ⊗
            </Tag>
            <Tag x={466} y={44} anchor="end" color={C.gold} size={10}>
              r = mv / qB
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 21. CyclotronSpiral — spiral path with kicks at the gap             */
/* ------------------------------------------------------------------ */

const spiralPoint = (s: number): Pt => {
  const a = TAU * 4.5 * s;
  const r = 9 + 55 * s;
  return { x: 240 + r * Math.cos(a), y: 135 - r * Math.sin(a) };
};

const SPIRAL_PATH = (() => {
  let d = "";
  for (let i = 0; i <= 260; i++) {
    const pt = spiralPoint(i / 260);
    d += `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}${i < 260 ? " " : ""}`;
  }
  return d;
})();

export function CyclotronSpiral() {
  const DURATION = 9;
  return (
    <ManimStage
      label="A charged particle spiralling outwards through two D-shaped dees, getting a kick at the gap every half turn."
      duration={DURATION}
      beats={[
        { at: 0, text: "A charged particle goes round and round inside two D-shaped boxes." },
        { at: 0.34, text: "Each time it crosses the gap, the voltage gives it a push and it speeds up." },
        { at: 0.68, text: "The lap time stays the same, so small pushes every lap make it spiral out faster and faster." },
      ]}
    >
      {(t, _p, uid) => {
        const sAt = (time: number) => {
          const p = ((((time / DURATION) % 1) + 1) % 1);
          return clamp(p * 1.04 - 0.02);
        };
        const s = sAt(t);
        const head = spiralPoint(s);
        const angle = TAU * 4.5 * s;
        const gapKick = Math.pow(1 - Math.min(1, Math.abs(Math.cos(angle)) * 3.2), 2);
        const fade = clamp((1 - s) / 0.045) * clamp(s / 0.012) + 0.0;
        const trail = trailAlong((time) => spiralPoint(sAt(time)), t, 0.018, 16);
        const marks = [
          { x: 64, y: 62 },
          { x: 64, y: 208 },
          { x: 416, y: 62 },
          { x: 416, y: 208 },
          { x: 90, y: 135 },
          { x: 390, y: 135 },
        ];
        return (
          <>
            {/* Field background marks */}
            {marks.map((m, i) => (
              <g key={i} opacity={0.3} stroke={C.sky} strokeWidth={1.4} fill="none">
                <circle cx={m.x} cy={m.y} r={7} />
                <path d={`M${m.x - 4} ${m.y - 4} L${m.x + 4} ${m.y + 4} M${m.x + 4} ${m.y - 4} L${m.x - 4} ${m.y + 4}`} />
              </g>
            ))}

            {/* Dees */}
            <path d="M234 65 A 70 70 0 0 0 234 205 Z" fill="rgba(90,182,255,0.06)" stroke="rgba(255,255,255,0.32)" strokeWidth={2} />
            <path d="M246 65 A 70 70 0 0 1 246 205 Z" fill="rgba(90,182,255,0.06)" stroke="rgba(255,255,255,0.32)" strokeWidth={2} />
            <Tag x={184} y={139} anchor="middle" color={C.muted} size={10}>
              Dee 1
            </Tag>
            <Tag x={296} y={139} anchor="middle" color={C.muted} size={10}>
              Dee 2
            </Tag>

            {/* Gap + kick glow */}
            <line x1={234} y1={65} x2={234} y2={205} stroke={C.gold} strokeWidth={2 + 2 * gapKick} opacity={0.18 + 0.75 * gapKick} />
            <line x1={246} y1={65} x2={246} y2={205} stroke={C.gold} strokeWidth={2 + 2 * gapKick} opacity={0.18 + 0.75 * gapKick} />

            {/* Spiral path */}
            <path d={SPIRAL_PATH} fill="none" stroke={C.gold} strokeWidth={1.8} opacity={0.28} />
            <Trail points={trail} fill={C.gold} r={4.4} opacity={0.55 * fade} />
            <g opacity={fade}>
              <Glow x={head.x} y={head.y} r={22} color="gold" opacity={0.8} uid={uid} />
              <circle cx={head.x} cy={head.y} r={6} fill={C.gold} stroke="#0b1020" strokeWidth={1.8} />
              <circle cx={head.x} cy={head.y} r={2.4} fill="#101a3a" />
            </g>
            {gapKick > 0.25 ? (
              <Tag x={240} y={236} anchor="middle" color={C.gold} size={11} opacity={gapKick}>
                + kick!
              </Tag>
            ) : null}

            <Tag x={466} y={26} anchor="end" color={C.sky} size={11}>
              B into page ⊗
            </Tag>
            <Tag x={466} y={44} anchor="end" color={C.gold} size={10}>
              every lap takes the same time T
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 22. MagnetCoil — moving magnet induces voltage in a coil            */
/* ------------------------------------------------------------------ */

export function MagnetCoil() {
  const DURATION = 8;
  return (
    <ManimStage
      label="A bar magnet moving back and forth near a coil, with induced current arrows and a galvanometer needle swinging."
      duration={DURATION}
      beats={[
        { at: 0, text: "Move a magnet near a coil and it creates a voltage — no battery needed." },
        { at: 0.34, text: "Only a changing flux makes voltage: move faster, get more voltage." },
        { at: 0.68, text: "Stop moving and the voltage disappears. The needle swings back to zero." },
      ]}
    >
      {(t, _p, uid) => {
        const p = t / DURATION;
        const emf = Math.cos(TAU * p); // zero at the turning points
        const mx = 112 + 36 * Math.sin(TAU * p);
        const prox = 0.5 + 0.5 * Math.sin(TAU * p);
        const needleA = 0.55 * emf;
        const ny = 214;
        const nx = 300;
        const fluxCurves = [0, 1, 2].map((i) => {
          const sy = 104 + i * 12;
          const ey = 100 + i * 14;
          return `M${mx + 22} ${sy} C ${mx + 80} ${sy - 8 + i * 6}, 250 ${ey - 14}, 300 ${ey}`;
        });
        return (
          <>
            {/* Flux curves */}
            {fluxCurves.map((d, i) => (
              <path key={i} d={d} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.14 + 0.4 * prox} strokeDasharray="6 7" />
            ))}

            {/* Magnet */}
            <g>
              <rect x={mx - 22} y={100} width={22} height={30} rx={5} fill={C.sky} />
              <rect x={mx} y={100} width={22} height={30} rx={5} fill={C.coral} />
              <Tag x={mx - 11} y={120} anchor="middle" color="#101a3a" size={14}>
                S
              </Tag>
              <Tag x={mx + 11} y={120} anchor="middle" color="#101a3a" size={14}>
                N
              </Tag>
            </g>

            {/* Coil */}
            {[306, 317, 328, 339].map((x) => (
              <ellipse key={x} cx={x} cy={116} rx={8} ry={38} fill="none" stroke={C.gold} strokeWidth={2.6} />
            ))}
            <Tag x={322} y={58} anchor="middle" color={C.muted} size={10}>
              coil
            </Tag>

            {/* Induced current arrow (flips with emf sign) */}
            <g opacity={0.2 + 0.75 * Math.abs(emf)}>
              <Arrow
                x1={356}
                y1={116 + 15 * Math.sign(emf || 1)}
                x2={356}
                y2={116 - 15 * Math.sign(emf || 1)}
                color={C.gold}
                width={2.8}
                head={8}
              />
            </g>
            <Tag x={366} y={112} color={C.gold} size={9} opacity={0.85}>
              induced
            </Tag>
            <Tag x={366} y={124} color={C.gold} size={9} opacity={0.85}>
              current
            </Tag>

            {/* Galvanometer */}
            <path d={`M322 154 V184 Q322 192 332 192 H300`} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth={2} />
            <circle cx={nx} cy={ny} r={25} fill="#101a3a" stroke="rgba(247,243,232,0.4)" strokeWidth={2} />
            <line
              x1={nx}
              y1={ny}
              x2={nx + Math.sin(needleA) * 20}
              y2={ny - Math.cos(needleA) * 20}
              stroke={C.coral}
              strokeWidth={2.6}
              strokeLinecap="round"
            />
            <circle cx={nx} cy={ny} r={3.5} fill={C.cream} />
            <Tag x={nx} y={ny + 42} anchor="middle" color={C.muted} size={9}>
              galvanometer
            </Tag>

            <Tag x={22} y={26} color={C.gold} size={11}>
              EMF = −dΦ/dt
            </Tag>
            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              {Math.abs(emf) < 0.12 ? "no motion → no voltage" : "changing flux → voltage"}
            </Tag>
            <Glow x={322} y={116} r={70} color="gold" opacity={0.12 + 0.2 * Math.abs(emf)} uid={uid} />
          </>
        );
      }}
    </ManimStage>
  );
}
