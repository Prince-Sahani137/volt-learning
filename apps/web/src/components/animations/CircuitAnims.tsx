import {
  Arrow,
  C,
  Dot,
  Glow,
  ManimStage,
  Tag,
  TAU,
  Trail,
  breathe,
  clamp,
  easeInOut,
  polyPoint,
  rectPoint,
  sinePoints,
  smooth,
  trailAlong,
  type Pt,
} from "./stage";

/* ------------------------------------------------------------------ */
/* 1. CircuitFlow — charges circulating and lighting a bulb            */
/* ------------------------------------------------------------------ */

export function CircuitFlow() {
  const DURATION = 28;
  const loop = { x: 96, y: 78, w: 288, h: 126, r: 22 };
  return (
    <ManimStage
      label="Charges circulating smoothly around a circuit and lighting a bulb."
      duration={DURATION}
      beats={[
        { at: 0, text: "Look at this loop of wire. A battery sits on the left, a bulb on the right, and tiny charges are moving all the way around." },
        { at: 0.17, text: "The battery acts like a water pump: it pushes charges out of its positive terminal and pulls them back into its negative terminal." },
        { at: 0.34, text: "As each charge moves round, it carries energy. Inside the bulb it gives up some energy, and that energy shows up as light and heat." },
        { at: 0.5, text: "Current, written I, tells us how much charge flows past a point each second. Its unit is the ampere, A, and one ampere means one coulomb per second." },
        { at: 0.67, text: "Notice the loop has only one path, so the same current flows through the battery, the wires and the bulb. What leaves the battery must come back." },
        { at: 0.84, text: "A closed loop is all a circuit needs. Break the loop anywhere with a switch and the charges stop, so the bulb goes dark." },
      ]}
    >
      {(t, _p, uid) => {
        const base = t / DURATION;
        const glow = 0.72 + 0.28 * Math.sin(TAU * base * 6);
        const dots = Array.from({ length: 9 }, (_, i) => {
          const at = (time: number) => {
            const u = ((((time / DURATION) * 0.9 + i / 9) % 1) + 1) % 1;
            return rectPoint(-u, loop.x, loop.y, loop.w, loop.h, loop.r);
          };
          return { head: at(t), trail: trailAlong(at, t, 0.055, 4) };
        });
        return (
          <>
            {/* Wire */}
            <rect
              x={loop.x}
              y={loop.y}
              width={loop.w}
              height={loop.h}
              rx={loop.r}
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth={6}
            />
            <rect
              x={loop.x}
              y={loop.y}
              width={loop.w}
              height={loop.h}
              rx={loop.r}
              fill="none"
              stroke="rgba(255,210,63,0.12)"
              strokeWidth={2}
            />

            {/* Flowing charges with comet trails */}
            {dots.map((d, i) => (
              <g key={i}>
                <Trail points={d.trail} fill={C.gold} r={4} />
                <Glow x={d.head.x} y={d.head.y} r={14} color="gold" opacity={0.5} uid={uid} />
                <Dot x={d.head.x} y={d.head.y} r={4} fill={C.gold} />
              </g>
            ))}

            {/* Battery on the left: short − on top, long + below */}
            <line x1={80} y1={132} x2={112} y2={132} stroke={C.cream} strokeWidth={2.5} strokeLinecap="round" />
            <line x1={74} y1={150} x2={118} y2={150} stroke={C.gold} strokeWidth={3.5} strokeLinecap="round" />
            <Tag x={62} y={136} anchor="end" color={C.sky} size={14}>
              −
            </Tag>
            <Tag x={62} y={155} anchor="end" color={C.coral} size={15}>
              +
            </Tag>
            <Tag x={96} y={226} anchor="middle" color={C.muted} size={10}>
              battery
            </Tag>

            {/* Bulb on the right */}
            <Glow x={384} y={141} r={44} color="gold" opacity={0.35 + 0.4 * glow} uid={uid} />
            <circle cx={384} cy={141} r={17} fill="#0d1533" stroke={C.gold} strokeWidth={3} />
            <circle cx={384} cy={141} r={7} fill={C.gold} opacity={0.45 + 0.55 * glow} />
            <Tag x={384} y={226} anchor="middle" color={C.muted} size={10}>
              bulb
            </Tag>

            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              current is the same everywhere
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 2. ParallelFlow — current splitting at a junction                   */
/* ------------------------------------------------------------------ */

const TOP_BRANCH: Pt[] = [
  { x: 70, y: 140 },
  { x: 70, y: 110 },
  { x: 76, y: 94 },
  { x: 92, y: 84 },
  { x: 120, y: 80 },
  { x: 360, y: 80 },
  { x: 388, y: 84 },
  { x: 404, y: 96 },
  { x: 410, y: 112 },
  { x: 410, y: 140 },
];
const BOTTOM_BRANCH: Pt[] = [
  { x: 70, y: 140 },
  { x: 70, y: 170 },
  { x: 76, y: 186 },
  { x: 92, y: 196 },
  { x: 120, y: 200 },
  { x: 360, y: 200 },
  { x: 388, y: 196 },
  { x: 404, y: 184 },
  { x: 410, y: 170 },
  { x: 410, y: 140 },
];

export function ParallelFlow() {
  const DURATION = 28;
  const toPoints = (pts: Pt[]) => pts.map((p) => `${p.x},${p.y}`).join(" ");
  return (
    <ManimStage
      label="Current splitting at a junction and rejoining after two parallel branches, with more current in the easier branch."
      duration={DURATION}
      beats={[
        { at: 0, text: "Here the wire reaches a junction and splits into two paths: an easy top branch with a small resistance, and a harder bottom branch." },
        { at: 0.17, text: "Electric current is the flow of charge, and it is measured in amperes, A. At a junction, charge cannot pile up or disappear." },
        { at: 0.34, text: "So the current entering the junction must equal the total current leaving it: I = I₁ + I₂. Every charge that comes in goes out somewhere." },
        { at: 0.5, text: "The top branch is easier to get through, so it gets the bigger share of the current. Watch the bright charges: more of them travel that way." },
        { at: 0.67, text: "The harder bottom branch is narrower and carries a smaller current. Both branches feel the same voltage from the cell because they share the same two ends." },
        { at: 0.84, text: "When the branches meet again, the currents rejoin. Parallel paths share the current, while series paths share the voltage." },
      ]}
    >
      {(t, _p, uid) => {
        const fast = Array.from({ length: 6 }, (_, i) => {
          const at = (time: number) => polyPoint(TOP_BRANCH, ((((time / DURATION) * 0.55 + i / 6) % 1) + 1) % 1);
          return { head: at(t), trail: trailAlong(at, t, 0.05, 4) };
        });
        const slow = Array.from({ length: 2 }, (_, i) => {
          const at = (time: number) => polyPoint(BOTTOM_BRANCH, ((((time / DURATION) * 0.22 + i / 2) % 1) + 1) % 1);
          return { head: at(t), trail: trailAlong(at, t, 0.07, 4) };
        });
        return (
          <>
            {/* Main wires */}
            <line x1={20} y1={140} x2={70} y2={140} stroke="rgba(255,255,255,0.16)" strokeWidth={6} strokeLinecap="round" />
            <line x1={410} y1={140} x2={460} y2={140} stroke="rgba(255,255,255,0.16)" strokeWidth={6} strokeLinecap="round" />
            {/* Top: easy wide path */}
            <polyline points={toPoints(TOP_BRANCH)} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            {/* Bottom: hard narrow path */}
            <polyline points={toPoints(BOTTOM_BRANCH)} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />

            {/* Resistor boxes */}
            <rect x={215} y={66} width={50} height={28} rx={7} fill="#111b3d" stroke={C.sky} strokeWidth={2} />
            <Tag x={240} y={84} anchor="middle" color={C.sky} size={11}>
              R₁
            </Tag>
            <rect x={218} y={190} width={44} height={20} rx={6} fill="#111b3d" stroke={C.coral} strokeWidth={2} />
            <Tag x={240} y={204} anchor="middle" color={C.coral} size={10}>
              R₂
            </Tag>
            <Tag x={240} y={50} anchor="middle" color={C.cream} size={10} opacity={0.8}>
              small R → big current
            </Tag>
            <Tag x={240} y={236} anchor="middle" color={C.cream} size={10} opacity={0.7}>
              big R → small current
            </Tag>

            {/* Charges */}
            {fast.map((d, i) => (
              <g key={`f${i}`}>
                <Trail points={d.trail} fill={C.gold} r={4} />
                <Dot x={d.head.x} y={d.head.y} r={4} fill={C.gold} />
              </g>
            ))}
            {slow.map((d, i) => (
              <g key={`s${i}`}>
                <Trail points={d.trail} fill={C.gold} r={3.2} opacity={0.45} />
                <Dot x={d.head.x} y={d.head.y} r={3.2} fill={C.gold} opacity={0.9} />
              </g>
            ))}

            {/* Junction nodes */}
            <Glow x={70} y={140} r={20} color="gold" opacity={0.6} uid={uid} />
            <circle cx={70} cy={140} r={6} fill={C.gold} />
            <Glow x={410} y={140} r={20} color="gold" opacity={0.6} uid={uid} />
            <circle cx={410} cy={140} r={6} fill={C.gold} />

            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              I = I₁ + I₂
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 3. DriftVelocity — slow zigzag drift of electrons in a wire         */
/* ------------------------------------------------------------------ */

function electronAt(i: number, time: number): Pt {
  const seed = i * 137.5;
  const speed = 13 + (i % 5) * 2.2;
  const raw = (((seed * 0.7 + time * speed) % 350) + 350) % 350;
  const x = 58 + raw;
  const baseY = 104 + ((i * 37) % 62);
  const y = baseY + Math.sin(time * (4 + (i % 4) * 0.7) + seed) * 5;
  return { x, y };
}

export function DriftVelocity() {
  const DURATION = 30;
  return (
    <ManimStage
      label="Electrons zigzagging and slowly drifting through a wire while a lamp glows at the end."
      duration={DURATION}
      beats={[
        { at: 0, text: "Inside a metal wire there are already lots of free electrons. Even with no battery connected, they jiggle and bounce around randomly all the time." },
        { at: 0.17, text: "When you connect a battery, it creates a push called voltage along the wire. The electrons still zigzag, but now they also drift slowly in one direction." },
        { at: 0.34, text: "That overall drift is very slow, about a tenth of a millimetre per second, slower than a snail. The bright dots show the drift and the faint dots show the jiggling." },
        { at: 0.5, text: "Current is not the drift speed itself. It is the charge passing per second, I = Q/t, measured in amperes. A wire can carry a big current even with slow electrons." },
        { at: 0.67, text: "So why does the lamp light instantly? The battery's push sets up an electric field along the wire almost at the speed of light, so all the electrons start drifting together." },
        { at: 0.84, text: "The metal ions stay fixed in place; only the free electrons move through them. That is why a wire keeps its shape while current flows." },
      ]}
    >
      {(t, _p, uid) => {
        const glow = 0.75 + 0.25 * Math.sin(TAU * (t / DURATION) * 5);
        const ions = Array.from({ length: 45 }, (_, k) => ({
          x: 72 + (k % 9) * 42,
          y: 98 + Math.floor(k / 9) * 21,
        }));
        const electrons = Array.from({ length: 28 }, (_, i) => {
          const pt = electronAt(i, t);
          const fade = clamp((pt.x - 52) / 18) * clamp((424 - pt.x) / 18);
          return { ...pt, fade };
        });
        return (
          <>
            {/* Wire */}
            <rect x={46} y={86} width={382} height={104} rx={26} fill="rgba(90,182,255,0.06)" stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
            <line x1={428} y1={138} x2={442} y2={138} stroke="rgba(255,255,255,0.3)" strokeWidth={4} strokeLinecap="round" />

            {/* Fixed positive ions */}
            {ions.map((pt, i) => (
              <circle key={i} cx={pt.x} cy={pt.y} r={2.4} fill={C.muted} opacity={0.22} />
            ))}

            {/* Electrons */}
            {electrons.map((pt, i) => (
              <circle key={i} cx={pt.x} cy={pt.y} r={3.3} fill={C.sky} opacity={pt.fade * 0.85} />
            ))}

            {/* Two highlighted electrons with zigzag trails */}
            {[0, 1].map((i) => {
              const head = electronAt(i, t);
              const trail = trailAlong((time) => electronAt(i, time), t, 0.03, 14);
              return (
                <g key={i}>
                  <Trail points={trail} fill={C.sky} r={3.4} opacity={0.5} />
                  <Glow x={head.x} y={head.y} r={14} color="sky" opacity={0.7} uid={uid} />
                  <circle cx={head.x} cy={head.y} r={4.2} fill={C.sky} />
                </g>
              );
            })}

            {/* Battery push hint */}
            <Arrow x1={54} y1={62} x2={108} y2={62} color={C.gold} width={3.2} head={9} />
            <Tag x={116} y={66} color={C.gold} size={10}>
              battery push →
            </Tag>

            {/* Lamp */}
            <Glow x={454} y={138} r={34} color="gold" opacity={0.35 + 0.4 * glow} uid={uid} />
            <circle cx={454} cy={138} r={11} fill="#0d1533" stroke={C.gold} strokeWidth={2.5} />
            <circle cx={454} cy={138} r={4.5} fill={C.gold} opacity={0.5 + 0.5 * glow} />
            <Tag x={454} y={168} anchor="middle" color={C.muted} size={10}>
              lamp
            </Tag>

            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              electron drift ≈ 0.1 mm/s
            </Tag>
            <Tag x={58} y={224} color={C.sky} size={10}>
              electrons: slow drift →
            </Tag>
            <Tag x={420} y={224} anchor="end" color={C.muted} size={10}>
              ions stay put
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 4. BatteryPump — voltage as height / pump                           */
/* ------------------------------------------------------------------ */

export function BatteryPump() {
  const DURATION = 28;
  const loop = { x: 100, y: 64, w: 280, h: 146, r: 22 };
  return (
    <ManimStage
      label="A battery pumping charges up to high potential, which then flow down through a bulb."
      duration={DURATION}
      beats={[
        { at: 0, text: "Imagine a water park. A pump lifts water up to the top of a slide, and then the water flows downhill, turning a wheel on the way." },
        { at: 0.17, text: "A battery does the same job for charge. Its voltage is like the height of the slide: it lifts each charge to a high energy level." },
        { at: 0.34, text: "The charges then flow through the bulb on the right and lose their energy there, making it glow. They leave the cell at its positive + terminal and return to its negative − terminal." },
        { at: 0.5, text: "Voltage is measured in volts, written V. One volt means the battery gives one joule of energy to each coulomb of charge that passes through it." },
        { at: 0.67, text: "In symbols, V = W/q: voltage is energy given per unit charge. Two volts means two joules for every coulomb." },
        { at: 0.84, text: "A battery does not make charge; it keeps pumping the same charges round and round. When it runs out, its voltage drops and the bulb dims." },
      ]}
    >
      {(t, _p, uid) => {
        const base = t / DURATION;
        const pulse = 0.5 + 0.5 * Math.sin(TAU * base * 10);
        const dots = Array.from({ length: 10 }, (_, i) => {
          const at = (time: number) => {
            const u = ((((time / DURATION) * 1.05 + i / 10) % 1) + 1) % 1;
            return rectPoint(u, loop.x, loop.y, loop.w, loop.h, loop.r);
          };
          return { head: at(t), trail: trailAlong(at, t, 0.045, 4) };
        });
        return (
          <>
            {/* Height levels */}
            <line x1={52} y1={64} x2={452} y2={64} stroke="rgba(255,255,255,0.16)" strokeDasharray="5 6" strokeWidth={1.5} />
            <line x1={52} y1={210} x2={452} y2={210} stroke="rgba(255,255,255,0.16)" strokeDasharray="5 6" strokeWidth={1.5} />
            <Tag x={444} y={50} anchor="end" color={C.gold} size={11}>
              high V (more energy)
            </Tag>
            <Tag x={444} y={236} anchor="end" color={C.muted} size={11}>
              low V
            </Tag>

            {/* Loop wire */}
            <rect x={loop.x} y={loop.y} width={loop.w} height={loop.h} rx={loop.r} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={6} />

            {/* Charges */}
            {dots.map((d, i) => (
              <g key={i}>
                <Trail points={d.trail} fill={C.gold} r={4} />
                <Glow x={d.head.x} y={d.head.y} r={13} color="gold" opacity={0.45} uid={uid} />
                <Dot x={d.head.x} y={d.head.y} r={4} fill={C.gold} />
              </g>
            ))}

            {/* Pump arrow on the left */}
            <Arrow x1={80} y1={182} x2={80} y2={104} color={C.coral} width={3.4} head={10} />
            <text
              x={52}
              y={140}
              textAnchor="middle"
              transform="rotate(-90 52 140)"
              fill={C.coral}
              fontSize={10}
              fontWeight={800}
            >
              battery = pump
            </text>

            {/* Bulb on the right */}
            <Glow x={380} y={137} r={42} color="gold" opacity={0.3 + 0.45 * pulse} uid={uid} />
            <circle cx={380} cy={137} r={16} fill="#0d1533" stroke={C.gold} strokeWidth={2.8} />
            <circle cx={380} cy={137} r={6.5} fill={C.gold} opacity={0.35 + 0.65 * pulse} />
            <Tag x={402} y={141} color={C.cream} size={10} opacity={0.85}>
              bulb
            </Tag>

            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              1 V = 1 J/C
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 5. ResistanceWire — thin vs thick wire                              */
/* ------------------------------------------------------------------ */

export function ResistanceWire() {
  const DURATION = 28;
  return (
    <ManimStage
      label="Charges moving slowly and bumping in a thin wire, and moving smoothly and faster in a thick wire."
      duration={DURATION}
      beats={[
        { at: 0, text: "Both wires get the same push from the battery, but the thin wire on top lets fewer charges through than the thick wire below. That opposition is called resistance." },
        { at: 0.17, text: "Think of walking down a corridor. A narrow corridor is hard to get through because people bump into each other; a wide corridor lets many more walk easily." },
        { at: 0.34, text: "In the thin wire, electrons collide more often with the ions of the metal, so the current is small. In the thick wire there is more room, so the current is large." },
        { at: 0.5, text: "Resistance R is measured in ohms, written Ω. A resistance of one ohm allows one ampere to flow when the voltage across it is one volt." },
        { at: 0.67, text: "The formula is R = ρL/A: resistance grows with length L and with the material's resistivity ρ, and it shrinks when the cross-section A is larger." },
        { at: 0.84, text: "That is why long extension cords are thicker, and why a thin filament in a bulb gets hot and glows. Squeeze the path and resistance goes up." },
      ]}
    >
      {(t) => {
        const thinDots = Array.from({ length: 7 }, (_, i) => {
          const u = ((((t / DURATION) * 0.32 + i / 7) % 1) + 1) % 1;
          const x = 120 + u * 308;
          const y = 92 + Math.sin(t * 13 + i * 2.1) * 3.5;
          return { x, y, o: clamp(u / 0.06) * clamp((1 - u) / 0.06) };
        });
        const thickDots = Array.from({ length: 16 }, (_, i) => {
          const u = ((((t / DURATION) * 1.0 + i / 16) % 1) + 1) % 1;
          const x = 120 + u * 308;
          const y = 178 + ((i * 11) % 22) + Math.sin(t * 8 + i) * 1.5;
          return { x, y, o: clamp(u / 0.05) * clamp((1 - u) / 0.05) };
        });
        const sparks = Array.from({ length: 6 }, (_, i) => ({
          x: 150 + i * 46,
          o: Math.max(0, Math.sin(t * 4.5 + i * 1.9)),
        }));
        return (
          <>
            {/* Same push into both */}
            <Arrow x1={28} y1={92} x2={100} y2={92} color={C.gold} width={3} head={9} />
            <Arrow x1={28} y1={186} x2={100} y2={186} color={C.gold} width={3} head={9} />
            <Tag x={62} y={144} anchor="middle" color={C.muted} size={10}>
              same push
            </Tag>

            {/* Thin wire */}
            <rect x={112} y={84} width={328} height={16} rx={8} fill="rgba(90,182,255,0.07)" stroke="rgba(255,255,255,0.24)" strokeWidth={2} />
            <Tag x={112} y={70} color={C.sky} size={10}>
              thin wire → bigger R
            </Tag>
            {thinDots.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={3} fill={C.sky} opacity={d.o * 0.95} />
            ))}
            {sparks.map((s, i) => (
              <circle key={i} cx={s.x} cy={92} r={2.4} fill={C.coral} opacity={s.o * 0.85} />
            ))}

            {/* Thick wire */}
            <rect x={112} y={166} width={328} height={46} rx={14} fill="rgba(255,210,63,0.07)" stroke="rgba(255,255,255,0.24)" strokeWidth={2} />
            <Tag x={112} y={156} color={C.gold} size={10}>
              thick wire → smaller R
            </Tag>
            {thickDots.map((d, i) => (
              <g key={i}>
                <Trail
                  points={Array.from({ length: 3 }, (_, k) => ({ x: d.x - (k + 1) * 5, y: d.y }))}
                  fill={C.gold}
                  r={3.2}
                  opacity={0.35 * d.o}
                />
                <circle cx={d.x} cy={d.y} r={3.4} fill={C.gold} opacity={d.o} />
              </g>
            ))}

            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              R = ρL/A
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 6. PowerBulb — brightness grows with current                        */
/* ------------------------------------------------------------------ */

export function PowerBulb() {
  const DURATION = 28;
  const loop = { x: 76, y: 78, w: 280, h: 120, r: 20 };
  return (
    <ManimStage
      label="A bulb getting brighter as the current increases, with live power readout."
      duration={DURATION}
      beats={[
        { at: 0, text: "Electrical power tells us how quickly electrical energy is turned into something else, like light or heat. The glowing bulb is doing that right now." },
        { at: 0.17, text: "Power is measured in watts, written W. One watt means one joule of energy is changed every second." },
        { at: 0.34, text: "For a bulb, power is P = V × I: multiply the voltage across it by the current through it. If a bulb has 12 volts across it and draws 2 amperes, that is 24 watts." },
        { at: 0.5, text: "Because V = IR, we can also write P = I²R. Doubling the current makes the power four times bigger, which is why the glow changes so much." },
        { at: 0.67, text: "Watch the bright charges speed up and the glow grow. More current means more energy delivered each second, so the bulb gets brighter and hotter." },
        { at: 0.84, text: "That is also why high-power appliances need thicker wires and fuses: too much power makes too much heat. A 100 W lamp uses 100 joules every second." },
      ]}
    >
      {(t, _p, uid) => {
        const b = breathe(t, DURATION);
        const I = 0.35 + 0.65 * b;
        const P = 12 * I;
        const dots = Array.from({ length: 9 }, (_, i) => {
          const at = (time: number) => {
            const u = ((((0.675 * time - 0.325 * (DURATION / TAU) * Math.sin(TAU * time / DURATION)) / 5.4 + i / 9) % 1) + 1) % 1;
            return rectPoint(-u, loop.x, loop.y, loop.w, loop.h, loop.r);
          };
          return { head: at(t), trail: trailAlong(at, t, 0.055, 4) };
        });
        const rays = Array.from({ length: 8 }, (_, k) => {
          const a = (k * TAU) / 8 + 0.2;
          return { a };
        });
        return (
          <>
            <rect x={loop.x} y={loop.y} width={loop.w} height={loop.h} rx={loop.r} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={6} />

            {/* Battery */}
            <line x1={60} y1={126} x2={92} y2={126} stroke={C.cream} strokeWidth={2.5} strokeLinecap="round" />
            <line x1={54} y1={152} x2={98} y2={152} stroke={C.gold} strokeWidth={3.5} strokeLinecap="round" />
            <Tag x={42} y={130} anchor="end" color={C.sky} size={14}>
              −
            </Tag>
            <Tag x={42} y={157} anchor="end" color={C.coral} size={15}>
              +
            </Tag>

            {/* Charges */}
            {dots.map((d, i) => (
              <g key={i}>
                <Trail points={d.trail} fill={C.gold} r={4 * (0.75 + 0.25 * b)} opacity={0.35 + 0.35 * b} />
                <Dot x={d.head.x} y={d.head.y} r={3.6 * (0.8 + 0.25 * b)} fill={C.gold} />
              </g>
            ))}

            {/* Bulb glow */}
            <Glow x={356} y={138} r={38 + 24 * b} color="gold" opacity={0.25 + 0.65 * b} uid={uid} />
            {rays.map(({ a }, i) => {
              const r1 = 22;
              const r2 = 26 + 12 * b;
              return (
                <line
                  key={i}
                  x1={356 + Math.cos(a) * r1}
                  y1={138 + Math.sin(a) * r1}
                  x2={356 + Math.cos(a) * r2}
                  y2={138 + Math.sin(a) * r2}
                  stroke={C.gold}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  opacity={0.15 + 0.6 * b}
                />
              );
            })}
            <circle cx={356} cy={138} r={16} fill="#0d1533" stroke={C.gold} strokeWidth={3} />
            <circle cx={356} cy={138} r={6 + 4 * b} fill={C.gold} opacity={0.4 + 0.6 * b} />

            {/* Heat squiggles */}
            {[0, 1, 2].map((i) => {
              const x = 336 + i * 20;
              const y = 112 - ((t * 18 + i * 14) % 26);
              return (
                <path
                  key={i}
                  d={`M${x} ${y} q 5 -5 0 -10 q -5 -5 0 -10`}
                  fill="none"
                  stroke={C.coral}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  opacity={0.45 * b}
                />
              );
            })}

            <Tag x={466} y={30} anchor="end" color={C.gold} size={13}>
              P = {P.toFixed(1)} W
            </Tag>
            <Tag x={466} y={48} anchor="end" color={C.muted} size={11}>
              I = {I.toFixed(2)} A
            </Tag>
            <Tag x={76} y={226} anchor="middle" color={C.muted} size={10}>
              12 V battery
            </Tag>
            <Tag x={356} y={226} anchor="middle" color={C.muted} size={10}>
              bulb
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 7. CapacitorCharge — charge building on plates                      */
/* ------------------------------------------------------------------ */

const LEFT_WIRE: Pt[] = [
  { x: 218, y: 236 },
  { x: 186, y: 236 },
  { x: 186, y: 204 },
];
const RIGHT_WIRE: Pt[] = [
  { x: 294, y: 204 },
  { x: 294, y: 236 },
  { x: 258, y: 236 },
];

export function CapacitorCharge() {
  const DURATION = 30;
  return (
    <ManimStage
      label="Charge flowing onto capacitor plates, building up opposite charges and an electric field between them."
      duration={DURATION}
      beats={[
        { at: 0, text: "A capacitor is two metal plates facing each other with a small gap between them. When we connect a battery, it starts moving charge from one plate to the other." },
        { at: 0.17, text: "The left plate loses electrons and becomes positive, shown in red. The right plate gains those electrons and becomes negative, shown in blue." },
        { at: 0.34, text: "As the plates charge, they push back against the battery. The charging current is large at first and slowly falls to zero as the capacitor fills up." },
        { at: 0.5, text: "An electric field, drawn as yellow arrows, builds up in the gap from the positive plate to the negative plate. The capacitor stores energy in this field." },
        { at: 0.67, text: "How much charge a capacitor holds for a given voltage is its capacitance, C. The formula is q = CV: charge in coulombs equals capacitance in farads times voltage in volts." },
        { at: 0.84, text: "Charging stops when the voltage across the plates equals the battery voltage. One farad is huge; everyday capacitors are measured in microfarads, µF." },
      ]}
    >
      {(t) => {
        const q = easeInOut(clamp(t / (DURATION * 0.72)));
        const fadeIn = smooth(clamp(t / 0.35));
        const fadeOut = 1 - smooth(clamp((t - DURATION * 0.9) / (DURATION * 0.1)));
        const fade = fadeIn * fadeOut;
        const current = Math.max(0, 1 - q) * fade;
        const fieldYs = [84, 112, 140, 168, 196];
        const plus = Array.from({ length: 6 }, (_, i) => ({ y: 78 + i * 24, o: smooth(clamp((q * 6 - i) / 0.9)) * fade }));
        return (
          <>
            {/* Wires + battery */}
            <path d="M186 204 V236 H218" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={2.5} />
            <path d="M294 204 V236 H258" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={2.5} />
            <rect x={218} y={224} width={40} height={24} rx={6} fill="#111b3d" stroke={C.gold} strokeWidth={2} />
            <Tag x={238} y={240} anchor="middle" color={C.gold} size={11}>
              V
            </Tag>

            {/* Plates */}
            <rect x={180} y={58} width={12} height={146} rx={4} fill={C.coral} />
            <rect x={288} y={58} width={12} height={146} rx={4} fill={C.sky} />
            <Tag x={240} y={46} anchor="middle" color={C.muted} size={10}>
              capacitor plates
            </Tag>

            {/* Charges on plates */}
            {plus.map((p, i) => (
              <g key={i} opacity={p.o}>
                <text x={164} y={p.y} textAnchor="middle" fill={C.coral} fontSize={16} fontWeight={900}>
                  +
                </text>
                <text x={310} y={p.y} textAnchor="middle" fill={C.sky} fontSize={18} fontWeight={900}>
                  −
                </text>
              </g>
            ))}

            {/* Electric field arrows between the plates */}
            {fieldYs.map((y) => (
              <Arrow
                key={y}
                x1={202}
                y1={y}
                x2={278}
                y2={y}
                color={C.gold}
                width={2.4}
                head={8}
                opacity={(0.16 + 0.8 * q) * fade}
              />
            ))}

            {/* Charging current dots on the wires */}
            {[0, 1, 2].map((i) => {
              const uL = ((((t / DURATION) * 2.2 + i / 3) % 1) + 1) % 1;
              const uR = ((((t / DURATION) * 2.2 + i / 3) % 1) + 1) % 1;
              const pl = polyPoint(LEFT_WIRE, uL);
              const pr = polyPoint(RIGHT_WIRE, uR);
              return (
                <g key={i} opacity={current}>
                  <circle cx={pl.x} cy={pl.y} r={4} fill={C.gold} />
                  <circle cx={pr.x} cy={pr.y} r={4} fill={C.gold} />
                </g>
              );
            })}

            <Tag x={20} y={28} color={C.gold} size={12}>
              q = {(q * 6).toFixed(1)} µC
            </Tag>
            <Tag x={466} y={28} anchor="end" color={C.muted} size={11}>
              V across plates → 12 V
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 8. AcWave — rotating phasor traces a sine wave                      */
/* ------------------------------------------------------------------ */

export function AcWave() {
  const DURATION = 30;
  return (
    <ManimStage
      label="A rotating arrow tracing a smooth sine wave with a live voltage readout."
      duration={DURATION}
      beats={[
        { at: 0, text: "A torch cell pushes current one way all the time: that is direct current, DC. Wall sockets are different: they push current one way, then the other, again and again. That is alternating current, AC." },
        { at: 0.17, text: "In India, the supply reverses 50 times every second, so it completes 50 full cycles per second. The frequency is f = 50 Hz and one cycle takes T = 0.02 seconds." },
        { at: 0.34, text: "Look at the rotating arrow, called a phasor. As it spins steadily, its height traces out a smooth sine wave: v = V₀ sin(ωt)." },
        { at: 0.5, text: "V₀ is the peak voltage, the biggest height the wave reaches. The wave goes up to +V₀, down to zero, down to −V₀, and back again." },
        { at: 0.67, text: "Because the voltage keeps changing, we quote its average effective value, called the RMS voltage. For a sine wave, V_rms = V₀/√2, about 0.707 times the peak." },
        { at: 0.84, text: "India's 230 V mains means an RMS voltage of 230 V, whose peak is about 325 V. For a resistor, the average power is P = V_rms I_rms = V_rms²/R." },
      ]}
    >
      {(t, _p, uid) => {
        const phase = TAU * 2 * (t / DURATION);
        const cx = 84;
        const cy = 135;
        const R = 42;
        const tipX = cx + Math.cos(phase) * R;
        const tipY = cy - Math.sin(phase) * R;
        const wave = sinePoints(132, 452, cy, R, -2, phase, 90);
        const startY = cy - Math.sin(phase) * R;
        return (
          <>
            {/* Guides */}
            <line x1={24} y1={cy} x2={462} y2={cy} stroke="rgba(255,255,255,0.22)" strokeWidth={1.5} />
            <line x1={40} y1={cy - R} x2={460} y2={cy - R} stroke="rgba(255,255,255,0.12)" strokeDasharray="4 6" />
            <line x1={40} y1={cy + R} x2={460} y2={cy + R} stroke="rgba(255,255,255,0.12)" strokeDasharray="4 6" />
            <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={1.8} />
            <line x1={cx} y1={cy - R - 8} x2={cx} y2={cy + R + 8} stroke="rgba(255,255,255,0.15)" strokeWidth={1.2} />

            {/* Wave */}
            <path d={wave} fill="none" stroke={C.gold} strokeWidth={3} strokeLinecap="round" />
            <line x1={tipX} y1={tipY} x2={132} y2={startY} stroke={C.sky} strokeWidth={1.5} strokeDasharray="4 5" opacity={0.65} />

            {/* Rotating arrow */}
            <Arrow x1={cx} y1={cy} x2={tipX} y2={tipY} color={C.gold} width={3.5} head={9} />
            <Glow x={tipX} y={tipY} r={16} color="gold" opacity={0.7} uid={uid} />
            <circle cx={tipX} cy={tipY} r={5} fill={C.gold} />
            <circle cx={cx} cy={cy} r={4} fill={C.cream} />

            {/* Wave head */}
            <Glow x={132} y={startY} r={18} color="gold" opacity={0.65} uid={uid} />
            <circle cx={132} cy={startY} r={5} fill={C.gold} />

            <Tag x={458} y={cy - R - 8} anchor="end" color={C.muted} size={10}>
              +V₀
            </Tag>
            <Tag x={458} y={cy + R + 16} anchor="end" color={C.muted} size={10}>
              −V₀
            </Tag>
            <Tag x={452} y={cy + 20} anchor="end" color={C.muted} size={10}>
              time →
            </Tag>
            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              v = V₀ sin ωt
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

/* ------------------------------------------------------------------ */
/* 9. LcrResonance — sweeping across a resonance curve                */
/* ------------------------------------------------------------------ */

const resonanceAmp = (r: number) => 0.1 + 0.9 * Math.exp(-Math.pow((r - 1) / 0.16, 2));
const resonanceX = (r: number) => 62 + ((r - 0.5) / 1.0) * 382;
const resonanceY = (r: number) => 205 - resonanceAmp(r) * 138;

export function LcrResonance() {
  const DURATION = 30;
  const curve = sampleResonanceCurve();
  return (
    <ManimStage
      label="A marker sweeping smoothly along a resonance curve that peaks sharply at the resonant frequency."
      duration={DURATION}
      beats={[
        { at: 0, text: "This curve shows how a series LCR circuit responds to different frequencies. Follow the glowing marker and watch how the current changes as we sweep the frequency." },
        { at: 0.17, text: "An inductor opposes changes in current and a capacitor opposes changes in voltage. Both offer opposition called reactance, measured in ohms, just like resistance." },
        { at: 0.34, text: "At low frequencies the capacitor dominates; at high frequencies the inductor dominates. The current is small at both ends of the curve." },
        { at: 0.5, text: "At one special frequency the two opposite effects cancel exactly. This is resonance, and the total impedance is just the resistance R, so the current is largest." },
        { at: 0.67, text: "The resonant frequency is f₀ = 1/(2π√(LC)). Watch the marker at the peak: the circuit rings strongly, like a swing pushed at just the right rhythm." },
        { at: 0.84, text: "A sharp, narrow peak means a high quality factor Q, which means less energy is lost. That is how a radio tunes into one station and ignores the others." },
      ]}
    >
      {(t, _p, uid) => {
        const r = 0.52 + 0.96 * breathe(t, DURATION);
        const mx = resonanceX(r);
        const my = resonanceY(r);
        const trail = trailAlong(
          (time) => {
            const rr = 0.52 + 0.96 * breathe(time, DURATION);
            return { x: resonanceX(rr), y: resonanceY(rr) };
          },
          t,
          0.07,
          7,
        );
        const peakX = resonanceX(1);
        const peakY = resonanceY(1);
        const atPeak = clamp(1 - Math.abs(r - 1) / 0.09);
        return (
          <>
            {/* Axes */}
            <line x1={54} y1={205} x2={450} y2={205} stroke="rgba(255,255,255,0.3)" strokeWidth={1.8} />
            <line x1={58} y1={205} x2={58} y2={50} stroke="rgba(255,255,255,0.22)" strokeWidth={1.6} />
            <Tag x={28} y={218} color={C.muted} size={10}>
              0
            </Tag>
            <Tag x={446} y={222} anchor="end" color={C.muted} size={10}>
              frequency f →
            </Tag>
            <text x={30} y={130} textAnchor="middle" transform="rotate(-90 30 130)" fill={C.muted} fontSize={10} fontWeight={800}>
              current I
            </text>

            {/* Curve */}
            <path d={curve} fill="none" stroke={C.gold} strokeWidth={3} strokeLinecap="round" />
            <line x1={peakX} y1={peakY} x2={peakX} y2={205} stroke="rgba(255,210,63,0.35)" strokeDasharray="4 5" strokeWidth={1.4} />
            <Glow x={peakX} y={peakY} r={18} color="gold" opacity={0.35 + 0.45 * atPeak} uid={uid} />
            <circle cx={peakX} cy={peakY} r={5} fill={C.gold} opacity={0.55 + 0.45 * atPeak} />
            <Tag x={peakX} y={54} anchor="middle" color={C.gold} size={10} opacity={0.7 + 0.3 * atPeak}>
              resonance peak at f₀
            </Tag>

            {/* Sweeping marker */}
            <line x1={mx} y1={my} x2={mx} y2={205} stroke={C.sky} strokeWidth={1.5} strokeDasharray="3 4" opacity={0.6} />
            <Trail points={trail} fill={C.gold} r={5} opacity={0.5} />
            <Glow x={mx} y={my} r={20} color="gold" opacity={0.7} uid={uid} />
            <circle cx={mx} cy={my} r={6} fill={C.cream} stroke={C.gold} strokeWidth={2.5} />
            <Tag x={mx} y={222} anchor="middle" color={C.muted} size={10}>
              f
            </Tag>

            <Tag x={466} y={26} anchor="end" color={C.gold} size={11}>
              I = {(resonanceAmp(r) * 10).toFixed(1)} A
            </Tag>
            <Tag x={24} y={28} color={C.muted} size={11}>
              f / f₀ = {r.toFixed(2)}
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}

function sampleResonanceCurve(): string {
  let d = "";
  for (let i = 0; i <= 100; i++) {
    const r = 0.5 + i / 100;
    const x = resonanceX(r);
    const y = resonanceY(r);
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}${i < 100 ? " " : ""}`;
  }
  return d;
}

/* ------------------------------------------------------------------ */
/* 10. Phasor — spinning voltage arrows adding tip-to-tail            */
/* ------------------------------------------------------------------ */

export function Phasor() {
  const DURATION = 30;
  const ox = 240;
  const oy = 140;
  const vr = 96;
  const vl = 78;
  const vc = 42;
  return (
    <ManimStage
      label="Three voltage phasors spinning together and adding tip to tail to give the total voltage at an angle."
      duration={DURATION}
      beats={[
        { at: 0, text: "In a series LCR circuit the voltages across the resistor, inductor and capacitor are not in step with each other. We draw each one as an arrow called a phasor." },
        { at: 0.17, text: "All the phasors spin together at the same angular frequency ω. The yellow arrow V_R points along the current, because voltage across a resistor is in step with current." },
        { at: 0.34, text: "The blue arrow V_L points 90° ahead of the current: an inductor's voltage leads because it opposes changes in current. The red arrow V_C points 90° behind, because a capacitor's voltage lags." },
        { at: 0.5, text: "Since V_L and V_C point in opposite directions, they partly cancel. Their difference, V_L − V_C, is all that remains of the vertical part." },
        { at: 0.67, text: "Now add the arrows tip to tail. The yellow horizontal arrow plus the vertical difference gives the green arrow: the total voltage V with magnitude V = √(V_R² + (V_L − V_C)²)." },
        { at: 0.84, text: "The angle between the total voltage and the current is the phase angle φ. Its cosine, cos φ = R/Z, is called the power factor, and it tells us how much of the power is truly used." },
      ]}
    >
      {(t) => {
        const rot = TAU * (t / DURATION);
        const deg = (rot * 180) / Math.PI;
        return (
          <>
            {/* Fixed legend */}
            <circle cx={24} cy={26} r={4} fill={C.gold} />
            <Tag x={34} y={30} color={C.cream} size={11}>
              V_R (with I)
            </Tag>
            <circle cx={24} cy={48} r={4} fill={C.sky} />
            <Tag x={34} y={52} color={C.cream} size={11}>
              V_L (90° ahead)
            </Tag>
            <circle cx={24} cy={70} r={4} fill={C.coral} />
            <Tag x={34} y={74} color={C.cream} size={11}>
              V_C (90° behind)
            </Tag>
            <circle cx={24} cy={92} r={4} fill={C.mint} />
            <Tag x={34} y={96} color={C.cream} size={11}>
              total V
            </Tag>

            <g transform={`rotate(${deg.toFixed(2)} ${ox} ${oy})`}>
              <line x1={ox} y1={oy} x2={ox + 132} y2={oy} stroke="rgba(255,255,255,0.16)" strokeDasharray="4 5" />
              <Arrow x1={ox} y1={oy} x2={ox + vr} y2={oy} color={C.gold} width={4} head={11} />
              <Arrow x1={ox + vr} y1={oy} x2={ox + vr} y2={oy - vl} color={C.sky} width={4} head={11} />
              <Arrow x1={ox + vr} y1={oy - vl} x2={ox + vr} y2={oy - (vl - vc)} color={C.coral} width={4} head={10} />
              <Arrow x1={ox} y1={oy} x2={ox + vr} y2={oy - (vl - vc)} color={C.mint} width={4.5} head={12} />
              <circle cx={ox} cy={oy} r={4} fill={C.cream} />
              <circle cx={ox + vr} cy={oy} r={3.5} fill={C.gold} />
              <circle cx={ox + vr} cy={oy - vl} r={3.5} fill={C.sky} />
              <circle cx={ox + vr} cy={oy - (vl - vc)} r={4} fill={C.mint} />
            </g>

            <Tag x={466} y={26} anchor="end" color={C.mint} size={11}>
              |V| = {Math.hypot(vr, vl - vc).toFixed(0)} units
            </Tag>
            <Tag x={466} y={44} anchor="end" color={C.gold} size={11}>
              V leads I by 21°
            </Tag>
          </>
        );
      }}
    </ManimStage>
  );
}
