import { Arrow, C, Glow, ManimStage, Tag, TAU, breathe, clamp, lerp, smooth, type Pt } from "./stage";

/* ------------------------------------------------------------------ */
/* ChargeBasics — what charge is, its unit, kinds, conservation        */
/* ------------------------------------------------------------------ */

function sceneOpacity(p: number, start: number, end: number, fade = 0.045): number {
  const fadeIn = start <= 0 ? 1 : smooth(clamp((p - start) / fade));
  const fadeOut = end >= 1 ? 1 : 1 - smooth(clamp((p - (end - fade)) / fade));
  return fadeIn * fadeOut;
}

const ORBITS = [
  { rx: 66, ry: 26, rot: 0, speed: 1.5, offset: 0.4 },
  { rx: 66, ry: 26, rot: 60, speed: -1.9, offset: 2.1 },
  { rx: 66, ry: 26, rot: -60, speed: 1.3, offset: 4.0 },
];

function orbitPoint(orbit: (typeof ORBITS)[number], t: number): Pt {
  const a = t * orbit.speed + orbit.offset;
  const ex = Math.cos(a) * orbit.rx;
  const ey = Math.sin(a) * orbit.ry;
  const r = (orbit.rot * Math.PI) / 180;
  return {
    x: 140 + ex * Math.cos(r) - ey * Math.sin(r),
    y: 135 + ex * Math.sin(r) + ey * Math.cos(r),
  };
}

const NUCLEUS = [
  { dx: -7, dy: -5, proton: true },
  { dx: 7, dy: -5, proton: true },
  { dx: 0, dy: 6, proton: false },
  { dx: -6, dy: 8, proton: false },
  { dx: 7, dy: 7, proton: true },
];

function AtomScene({ t, uid }: { t: number; uid: string }) {
  return (
    <>
      {ORBITS.map((orbit, i) => (
        <ellipse
          key={i}
          cx={140}
          cy={135}
          rx={orbit.rx}
          ry={orbit.ry}
          transform={`rotate(${orbit.rot} 140 135)`}
          fill="none"
          stroke="rgba(154,166,196,0.35)"
          strokeWidth={1.4}
          strokeDasharray="3 4"
        />
      ))}
      <Glow x={140} y={135} r={48} color="coral" opacity={0.35} uid={uid} />
      {NUCLEUS.map((n, i) => (
        <circle key={i} cx={140 + n.dx} cy={135 + n.dy} r={7.5} fill={n.proton ? C.coral : C.muted} />
      ))}
      <Tag x={140} y={138.5} anchor="middle" color="#101a3a" size={12}>
        +
      </Tag>
      {ORBITS.map((orbit, i) => {
        const pt = orbitPoint(orbit, t);
        return (
          <g key={`e${i}`}>
            <Glow x={pt.x} y={pt.y} r={15} color="sky" opacity={0.55} uid={uid} />
            <circle cx={pt.x} cy={pt.y} r={5.2} fill={C.sky} />
            <Tag x={pt.x} y={pt.y + 2.6} anchor="middle" color="#101a3a" size={9}>
              −
            </Tag>
          </g>
        );
      })}

      <Tag x={280} y={62} color={C.gold} size={12}>
        Inside every atom
      </Tag>
      <Tag x={280} y={92} color={C.coral} size={12}>
        • protons carry + charge
      </Tag>
      <Tag x={280} y={116} color={C.sky} size={12}>
        • electrons carry − charge
      </Tag>
      <Tag x={280} y={146} color={C.cream} size={11} opacity={0.9}>
        Charge is a property of matter,
      </Tag>
      <Tag x={280} y={163} color={C.cream} size={11} opacity={0.9}>
        like mass — some particles
      </Tag>
      <Tag x={280} y={180} color={C.cream} size={11} opacity={0.9}>
        always have it.
      </Tag>
      <Tag x={280} y={214} color={C.muted} size={10}>
        atom ≈ 0.1 nanometres across
      </Tag>
    </>
  );
}

function UnitScene({ t, uid }: { t: number; uid: string }) {
  const pulse = 0.6 + 0.4 * breathe(t, 3);
  const dots = Array.from({ length: 10 }, (_, i) => {
    const a = TAU * (i / 10) + t * 0.6;
    return { x: 116 + Math.cos(a) * 54, y: 142 + Math.sin(a) * 40 };
  });
  return (
    <>
      <circle cx={116} cy={142} r={66} fill="rgba(255,210,63,0.08)" stroke={C.gold} strokeWidth={2.2} opacity={0.8} />
      <Glow x={116} y={142} r={80} color="gold" opacity={0.28 * pulse} uid={uid} />
      <Tag x={116} y={150} anchor="middle" color={C.gold} size={50}>
        Q
      </Tag>
      <Tag x={116} y={176} anchor="middle" color={C.cream} size={12}>
        electric charge
      </Tag>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={2.2} fill={C.sky} opacity={0.75} />
      ))}

      <Tag x={216} y={70} color={C.muted} size={11}>
        We measure charge in
      </Tag>
      <Tag x={216} y={106} color={C.gold} size={27}>
        coulombs (C)
      </Tag>
      <rect x={216} y={122} width={236} height={2} rx={1} fill="rgba(255,255,255,0.18)" />
      <Tag x={216} y={150} color={C.cream} size={12}>
        1 C = charge of about
      </Tag>
      <Tag x={216} y={172} color={C.sky} size={16}>
        6.25 × 10¹⁸ electrons
      </Tag>
      <Tag x={216} y={202} color={C.cream} size={11} opacity={0.85}>
        That is 6,250,000,000,000,000,000 electrons!
      </Tag>
      <Tag x={216} y={226} color={C.muted} size={10}>
        So everyday charges are tiny: µC, nC, pC
      </Tag>
    </>
  );
}

function KindsScene({ t, uid }: { t: number; uid: string }) {
  const push = breathe(t, 3.2);
  const leftX = 150 - push * 20;
  const rightX = 150 + push * 20;
  const pull = 62 - 18 * breathe(t, 3.2);
  return (
    <>
      <Tag x={22} y={34} color={C.cream} size={11}>
        Only two kinds of charge
      </Tag>

      {/* like charges repel */}
      <Glow x={leftX} y={88} r={34} color="coral" opacity={0.5} uid={uid} />
      <Glow x={rightX} y={88} r={34} color="coral" opacity={0.5} uid={uid} />
      <circle cx={leftX} cy={88} r={20} fill={C.coral} />
      <circle cx={rightX} cy={88} r={20} fill={C.coral} />
      <Tag x={leftX} y={95} anchor="middle" color="#101a3a" size={21}>
        +
      </Tag>
      <Tag x={rightX} y={95} anchor="middle" color="#101a3a" size={21}>
        +
      </Tag>
      <Arrow x1={leftX - 26} y1={88} x2={leftX - 62} y2={88} color={C.coral} width={3.4} head={9} />
      <Arrow x1={rightX + 26} y1={88} x2={rightX + 62} y2={88} color={C.coral} width={3.4} head={9} />
      <Tag x={112} y={136} anchor="middle" color={C.coral} size={11}>
        like charges repel
      </Tag>

      {/* opposite attract */}
      <Glow x={350} y={88} r={34} color="coral" opacity={0.45} uid={uid} />
      <Glow x={350 + pull} y={88} r={34} color="sky" opacity={0.45} uid={uid} />
      <circle cx={350} cy={88} r={20} fill={C.coral} />
      <circle cx={350 + pull} cy={88} r={20} fill={C.sky} />
      <Tag x={350} y={95} anchor="middle" color="#101a3a" size={21}>
        +
      </Tag>
      <Tag x={350 + pull} y={95} anchor="middle" color="#101a3a" size={22}>
        −
      </Tag>
      <Arrow x1={374} y1={88} x2={392} y2={88} color={C.coral} width={2.8} head={8} />
      <Arrow x1={350 + pull - 24} y1={88} x2={350 + pull - 42} y2={88} color={C.sky} width={2.8} head={8} />
      <Tag x={362} y={136} anchor="middle" color={C.mint} size={11}>
        opposites attract
      </Tag>

      {/* neutral object */}
      <line x1={34} y1={158} x2={446} y2={158} stroke="rgba(255,255,255,0.12)" />
      <Tag x={22} y={196} color={C.cream} size={11}>
        In an ordinary object, + and − balance:
      </Tag>
      <Tag x={22} y={216} color={C.mint} size={12}>
        neutral → no overall charge
      </Tag>
      <g>
        {Array.from({ length: 13 }, (_, i) => (
          <g key={i}>
            <circle cx={298 + (i % 5) * 30} cy={186 + Math.floor(i / 5) * 28} r={9} fill={i % 2 === 0 ? C.coral : C.sky} opacity={0.9} />
            <Tag x={298 + (i % 5) * 30} y={190 + Math.floor(i / 5) * 28} anchor="middle" color="#101a3a" size={11}>
              {i % 2 === 0 ? "+" : "−"}
            </Tag>
          </g>
        ))}
      </g>
    </>
  );
}

function TransferScene({ t, uid }: { t: number; uid: string }) {
  const strand = Math.floor(t * 2) % 2;
  const electrons = Array.from({ length: 4 }, (_, i) => {
    const u = ((t * 0.55 + i / 4) % 1 + 1) % 1;
    return {
      x: lerp(198, 292, u),
      y: lerp(strand === 0 ? 122 : 146, strand === 0 ? 150 : 124, u) + Math.sin(u * Math.PI) * (strand === 0 ? -14 : 14),
      o: clamp(u / 0.08) * clamp((1 - u) / 0.08),
    };
  });
  const eCount = Math.round(3 * factor(t));
  return (
    <>
      <Tag x={22} y={34} color={C.cream} size={11}>
        Rubbing moves electrons — charge is never made
      </Tag>

      {/* glass rod */}
      <Glow x={126} y={135} r={52} color="coral" opacity={0.22} uid={uid} />
      <rect x={62} y={108} width={136} height={54} rx={18} fill="rgba(90,182,255,0.13)" stroke={C.sky} strokeWidth={2.6} />
      <Tag x={118} y={141} anchor="middle" color={C.cream} size={12}>
        glass rod
      </Tag>
      <Tag x={118} y={190} anchor="middle" color={C.coral} size={13}>
        + positive
      </Tag>
      <Tag x={118} y={208} anchor="middle" color={C.muted} size={10}>
        lost electrons
      </Tag>
      {Array.from({ length: eCount }, (_, i) => (
        <Tag key={i} x={88 + i * 28} y={92} anchor="middle" color={C.coral} size={16}>
          +
        </Tag>
      ))}

      {/* cloth */}
      <rect x={292} y={108} width={132} height={54} rx={14} fill="rgba(181,150,255,0.14)" stroke={C.violet} strokeWidth={2.6} />
      <Tag x={358} y={141} anchor="middle" color={C.cream} size={12}>
        silk cloth
      </Tag>
      <Tag x={358} y={190} anchor="middle" color={C.sky} size={13}>
        − negative
      </Tag>
      <Tag x={358} y={208} anchor="middle" color={C.muted} size={10}>
        gained electrons
      </Tag>
      {Array.from({ length: eCount }, (_, i) => (
        <Tag key={i} x={318 + i * 28} y={92} anchor="middle" color={C.sky} size={16}>
          −
        </Tag>
      ))}

      {/* moving electrons */}
      {electrons.map((e, i) => (
        <g key={i} opacity={e.o}>
          <Glow x={e.x} y={e.y} r={14} color="sky" opacity={0.6} uid={uid} />
          <circle cx={e.x} cy={e.y} r={5} fill={C.sky} />
          <Tag x={e.x} y={e.y + 2.6} anchor="middle" color="#101a3a" size={9}>
            −
          </Tag>
        </g>
      ))}
      <Arrow x1={204} y1={96} x2={286} y2={96} color={C.sky} width={2.6} head={8} />
      <Tag x={244} y={84} anchor="middle" color={C.sky} size={10}>
        electrons move →
      </Tag>

      <rect x={150} y={226} width={180} height={26} rx={13} fill="rgba(79,227,166,0.12)" stroke={C.mint} strokeWidth={1.6} />
      <Tag x={240} y={243} anchor="middle" color={C.mint} size={11}>
        total charge stays zero ✓
      </Tag>
    </>
  );
}

function factor(t: number): number {
  return 0.5 + 0.5 * Math.sin(t * 1.6);
}

function QuantisedScene({ t, uid }: { t: number; uid: string }) {
  const pulse = breathe(t, 2.6);
  return (
    <>
      <Tag x={22} y={34} color={C.cream} size={11}>
        Charge comes in whole packets
      </Tag>
      <Glow x={240} y={108} r={72} color="gold" opacity={0.18 + 0.12 * pulse} uid={uid} />
      <Tag x={240} y={122} anchor="middle" color={C.gold} size={40}>
        Q = n e
      </Tag>
      <Tag x={240} y={152} anchor="middle" color={C.cream} size={12}>
        n must be a whole number: 1, 2, 3, …
      </Tag>
      <Tag x={240} y={176} anchor="middle" color={C.sky} size={13}>
        e = 1.6 × 10⁻¹⁹ C
      </Tag>

      <line x1={40} y1={196} x2={440} y2={196} stroke="rgba(255,255,255,0.12)" />
      {Array.from({ length: 9 }, (_, i) => {
        const lit = (Math.floor(t * 1.3) % 9) === i;
        return (
          <g key={i}>
            <circle cx={64 + i * 44} cy={228} r={lit ? 11 : 8} fill={lit ? C.gold : "rgba(255,210,63,0.4)"} />
            <Tag x={64 + i * 44} y={231.5} anchor="middle" color="#101a3a" size={10}>
              e
            </Tag>
          </g>
        );
      })}
      <Tag x={440} y={232} anchor="end" color={C.muted} size={10}>
        never half an electron
      </Tag>
    </>
  );
}

export function ChargeBasics() {
  const DURATION = 36;
  return (
    <ManimStage
      label="An atom with positive protons and negative electrons, the coulomb unit, attraction and repulsion, electron transfer and charge quantisation."
      duration={DURATION}
      beats={[
        {
          at: 0,
          text: "Let's start with the most basic idea in electricity: charge. Everything around you is made of tiny atoms, and every atom has even tinier particles called protons and electrons.",
        },
        {
          at: 0.14,
          text: "Protons carry a positive charge, shown as red plus signs, and electrons carry a negative charge, shown as blue minus signs. Charge is a built-in property of these particles, just like mass is a property of matter.",
        },
        {
          at: 0.29,
          text: "Charge has the symbol Q, and we measure it in units called coulombs, written C. One coulomb is a huge amount of charge: it equals the charge of about 6.25 × 10¹⁸ electrons, so everyday charges are tiny.",
        },
        {
          at: 0.43,
          text: "There are only two kinds of charge, positive and negative. Two positive charges push each other away, while a positive and a negative charge pull together. We say: like charges repel, opposite charges attract.",
        },
        {
          at: 0.57,
          text: "In an ordinary object the positive protons balance the negative electrons, so it is neutral. When you rub a glass rod with silk, some electrons jump from the rod to the silk, leaving the rod positive and the silk negative.",
        },
        {
          at: 0.71,
          text: "Rubbing never creates or destroys charge; it only moves electrons. The total charge before and after stays exactly the same. This rule is called conservation of charge.",
        },
        {
          at: 0.86,
          text: "Charge also comes only in whole packets of size e = 1.6 × 10⁻¹⁹ C. So the charge on any object is Q = ne, where n is a whole number. A tiny rubbed balloon might hold only about 10⁻⁸ C.",
        },
      ]}
    >
      {(t, p, uid) => {
        const a = sceneOpacity(p, 0, 0.26);
        const b = sceneOpacity(p, 0.22, 0.42);
        const c = sceneOpacity(p, 0.38, 0.58);
        const d = sceneOpacity(p, 0.54, 0.8);
        const e = sceneOpacity(p, 0.76, 1);
        return (
          <>
            <g opacity={a}>
              <AtomScene t={t} uid={uid} />
            </g>
            <g opacity={b}>
              <UnitScene t={t} uid={uid} />
            </g>
            <g opacity={c}>
              <KindsScene t={t} uid={uid} />
            </g>
            <g opacity={d}>
              <TransferScene t={t} uid={uid} />
            </g>
            <g opacity={e}>
              <QuantisedScene t={t} uid={uid} />
            </g>
            {b > 0.3 ? (
              <Tag x={22} y={252} color={C.muted} size={10} opacity={b}>
                symbol Q · unit coulomb (C)
              </Tag>
            ) : null}
            {e > 0.4 ? (
              <Tag x={22} y={252} color={C.muted} size={10} opacity={e}>
                unit of Q: coulomb (C)
              </Tag>
            ) : null}
          </>
        );
      }}
    </ManimStage>
  );
}

