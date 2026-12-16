import { z } from "zod";
import { RangeSchema } from "./primitives";

/**
 * Widgets are the interactive workspaces used by `explore` screens (and
 * optionally as a visual on `explain` screens). Each kind owns its config
 * schema and a fixed set of metric names it emits, so tasks stay data-only.
 *
 * Adding a new widget kind is additive and does not break schemaVersion 1.
 */

const CoulombGraphConfigSchema = z
  .strictObject({
    q1Range: RangeSchema.optional(),
    q2Range: RangeSchema.optional(),
    rRange: RangeSchema.optional(),
    initial: z
      .strictObject({
        q1: z.number().optional(),
        q2: z.number().optional(),
        r: z.number().positive().optional(),
      })
      .optional(),
  })
  .describe(
    "Charges are in microcoulombs (q1, q2) and separation r is in metres. Emits metrics: q1, q2, r, F (newtons).",
  );

const ChargeSandboxConfigSchema = z
  .strictObject({
    initialQ1: z.number().min(-10).max(10).optional(),
    initialQ2: z.number().min(-10).max(10).optional(),
    draggable: z.boolean().optional(),
  })
  .describe(
    "Two charges in microcoulombs whose signs can be flipped. Emits metrics: q1, q2, sameSign (1 or 0), distance.",
  );

const VectorAdderConfigSchema = z
  .strictObject({
    initialAngle: z.number().min(0).max(180).optional(),
  })
  .describe(
    "Two unit vectors with an adjustable angle between them. Emits metrics: resultant (0-2), angle (degrees between the vectors, 0-180).",
  );

const FluxCanvasConfigSchema = z
  .strictObject({
    initialE: z.number().min(50).max(1000).optional(),
    initialA: z.number().min(0.5).max(5).optional(),
    initialAngle: z.number().min(0).max(180).optional(),
  })
  .describe(
    "Uniform field E (N/C) through a flat surface of area A (m²). Angle is between E and the surface normal (degrees, 0-180). Emits metrics: E, A, angle, flux (N m²/C).",
  );

const GaussSheetConfigSchema = z
  .strictObject({
    initialQ: z.number().int().min(-10).max(10).optional(),
    initialRadius: z.number().min(0.4).max(1.5).optional(),
    initialEnclosed: z.boolean().optional(),
  })
  .describe(
    "A point charge q in nanocoulombs and a circular Gaussian surface of radius R in metres. Emits metrics: q (nC), enclosed (1 or 0), radius (m), flux (N m²/C).",
  );

const ForceBalanceConfigSchema = z
  .strictObject({
    mode: z.enum(["distance", "charge"]).optional(),
    left: z
      .strictObject({
        q1: z.number().min(-10).max(10),
        q2: z.number().min(-10).max(10),
        r: z.number().min(0.2).max(5),
      })
      .optional(),
    rightCharge: z.number().min(0.1).max(10).optional(),
    rightR: z.number().min(0.2).max(5).optional(),
    initial: z.number().min(0.05).max(10).optional(),
    range: RangeSchema.optional(),
    tolerance: z.number().min(0.005).max(0.2).optional(),
  })
  .describe(
    "A two-pan balance comparing two Coulomb forces. Left pan: charges q1, q2 (µC) at separation r (m). Right pan: in 'distance' mode the separation is the unknown; in 'charge' mode the right charge is the unknown and rightR is fixed. Emits metrics: r, q, leftForce, rightForce, tilt, balanced (1 or 0).",
  );

const ChargeShareConfigSchema = z
  .strictObject({
    initialA: z.number().min(-10).max(10).optional(),
    initialB: z.number().min(-10).max(10).optional(),
    targetB: z.number().min(-10).max(10).optional(),
    tolerance: z.number().min(0.01).max(1).optional(),
    allowGround: z.boolean().optional(),
  })
  .describe(
    "Two identical conducting spheres A and B holding charges in microcoulombs. Touching them shares the charge equally; grounding drains one. Emits metrics: qA, qB, total, moves, solved (1 or 0).",
  );

const NullPointConfigSchema = z
  .strictObject({
    q1: z.number().min(-10).max(10).optional(),
    q2: z.number().min(-10).max(10).optional(),
    separation: z.number().min(0.5).max(5).optional(),
    initialX: z.number().min(0).max(5).optional(),
    tolerance: z.number().min(0.001).max(0.2).optional(),
  })
  .describe(
    "Two fixed charges q1 and q2 (microcoulombs) separated by L metres. A +1 microcoulomb probe slides between them. Emits metrics: x (m), netForce (N, signed), leftForce, rightForce, solved (1 or 0).",
  );

const FluxTiltConfigSchema = z
  .strictObject({
    E: z.number().min(1).max(1000).optional(),
    A: z.number().min(0.1).max(5).optional(),
    targetFlux: z.number().min(0).max(5000).optional(),
    initialAngle: z.number().min(0).max(90).optional(),
    tolerance: z.number().min(0.001).max(0.3).optional(),
  })
  .describe(
    "Uniform field E (N/C) through a flat surface of area A (m²) tilted by theta degrees from perpendicular. Emits metrics: flux, angle, solved (1 or 0), E, A.",
  );

const PotentialMapConfigSchema = z
  .strictObject({
    q1: z.number().min(-10).max(10).optional(),
    q2: z.number().min(-10).max(10).optional(),
    separation: z.number().min(0.5).max(5).optional(),
    initialX: z.number().min(-2.9).max(2.9).optional(),
    initialY: z.number().min(-1.5).max(1.5).optional(),
    targetV: z.number().min(-1000000).max(1000000).optional(),
    tolerance: z.number().min(1).max(100000).optional(),
    showEquipotentials: z.boolean().optional(),
  })
  .describe(
    "One or two point charges (microcoulombs) with a draggable probe. Shows the electric potential V at the probe in volts. Emits metrics: x, y (m), V (V), r (m), solved (1 or 0).",
  );

const CapacitorLabConfigSchema = z
  .strictObject({
    initialA: z.number().min(0.001).max(0.2).optional(),
    initialD: z.number().min(0.1).max(10).optional(),
    initialK: z.number().min(1).max(8).optional(),
    initialV: z.number().min(0).max(24).optional(),
    targetMetric: z.enum(["C", "Q", "U"]).optional(),
    targetValue: z.number().positive().optional(),
    tolerance: z.number().min(0.005).max(0.2).optional(),
  })
  .describe(
    "Parallel-plate capacitor with area A (m²), separation d (mm), dielectric constant K and battery voltage V. Emits metrics: C (pF), Q (pC), U (pJ), E (kV/m), K, A, d, V, solved (1 or 0).",
  );

const CircuitLabConfigSchema = z
  .strictObject({
    mode: z.enum(["single", "series", "parallel"]).optional(),
    allowModeSwitch: z.boolean().optional(),
    initialR1: z.number().min(0.1).max(100).optional(),
    initialR2: z.number().min(0.1).max(100).optional(),
    initialV: z.number().min(0).max(24).optional(),
    internalResistance: z.number().min(0).max(10).optional(),
    showInternal: z.boolean().optional(),
    targetMetric: z.enum(["I", "Req", "P", "terminalV"]).optional(),
    targetValue: z.number().optional(),
    tolerance: z.number().min(0.005).max(0.2).optional(),
  })
  .describe(
    "Cell and resistors in single, series or parallel mode. Optional internal resistance. Emits metrics: I (A), Req (Ω, external), V1, V2 (V), P (W, external), terminalV (V), solved (1 or 0).",
  );

const MagneticForceConfigSchema = z
  .strictObject({
    initialSpeed: z.number().min(0.5).max(10).optional(),
    initialField: z.number().min(0.05).max(2).optional(),
    targetMetric: z.enum(["F", "r"]).optional(),
    targetValue: z.number().positive().optional(),
    tolerance: z.number().min(0.005).max(0.1).optional(),
  })
  .describe(
    "A proton moving perpendicular to a uniform magnetic field. Sliders set speed (10^6 m/s) and field (T). Emits metrics: F (N), r (m), speed (10^6 m/s), B (T), solved (1 or 0).",
  );

const LensLabConfigSchema = z
  .strictObject({
    initialF: z.number().min(5).max(30).optional(),
    initialU: z.number().min(5).max(60).optional(),
    targetMetric: z.enum(["v", "m"]).optional(),
    targetValue: z.number().optional(),
    tolerance: z.number().min(0.005).max(0.2).optional(),
  })
  .describe(
    "Converging lens with focal length f and object distance u (both cm). Emits signed metrics: u, v (cm), m, f, solved (1 or 0).",
  );

const InterferenceLabConfigSchema = z
  .strictObject({
    initialLambda: z.number().min(400).max(700).optional(),
    initialSlitSeparation: z.number().min(0.1).max(1).optional(),
    initialScreenDistance: z.number().min(0.5).max(2).optional(),
    targetBeta: z.number().positive().optional(),
    tolerance: z.number().min(0.005).max(0.1).optional(),
  })
  .describe(
    "Young's double slit with wavelength (nm), slit separation (mm) and screen distance (m). Emits metrics: beta (mm fringe width), lambda (nm), d (mm), D (m), solved (1 or 0).",
  );

const PolariserLabConfigSchema = z
  .strictObject({
    initialAngle: z.number().min(0).max(90).optional(),
    targetIntensity: z.number().min(0).max(100).optional(),
    tolerance: z.number().min(0.5).max(10).optional(),
  })
  .describe(
    "Unpolarised light through a fixed polariser and an analyser rotated by theta. Emits metrics: intensity (% of the first polariser), angle (°), solved (1 or 0).",
  );

export const WidgetSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("coulombGraph"), config: CoulombGraphConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("chargeSandbox"), config: ChargeSandboxConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("vectorAdder"), config: VectorAdderConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("fluxCanvas"), config: FluxCanvasConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("gaussSheet"), config: GaussSheetConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("forceBalance"), config: ForceBalanceConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("chargeShare"), config: ChargeShareConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("nullPoint"), config: NullPointConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("fluxTilt"), config: FluxTiltConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("potentialMap"), config: PotentialMapConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("capacitorLab"), config: CapacitorLabConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("circuitLab"), config: CircuitLabConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("magneticForce"), config: MagneticForceConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("lensLab"), config: LensLabConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("interferenceLab"), config: InterferenceLabConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("polariserLab"), config: PolariserLabConfigSchema.optional() }),
]);

export type Widget = z.infer<typeof WidgetSchema>;
export type WidgetKind = Widget["kind"];

/** Metric names each widget kind emits for `explore` task checks. */
export const WIDGET_METRICS = {
  coulombGraph: ["q1", "q2", "r", "F"],
  chargeSandbox: ["q1", "q2", "sameSign", "distance"],
  vectorAdder: ["resultant", "angle"],
  fluxCanvas: ["E", "A", "angle", "flux"],
  gaussSheet: ["q", "enclosed", "radius", "flux"],
  forceBalance: ["r", "q", "leftForce", "rightForce", "tilt", "balanced"],
  chargeShare: ["qA", "qB", "total", "moves", "solved"],
  nullPoint: ["x", "netForce", "leftForce", "rightForce", "solved"],
  fluxTilt: ["flux", "angle", "solved", "E", "A"],
  potentialMap: ["x", "y", "V", "r", "solved"],
  capacitorLab: ["C", "Q", "U", "E", "K", "A", "d", "V", "solved"],
  circuitLab: ["I", "Req", "V1", "V2", "P", "terminalV", "solved"],
  magneticForce: ["F", "r", "speed", "B", "solved"],
  lensLab: ["u", "v", "f", "m", "solved"],
  interferenceLab: ["beta", "lambda", "d", "D", "solved"],
  polariserLab: ["intensity", "angle", "solved"],
} as const satisfies Record<WidgetKind, readonly string[]>;

export const TaskOpSchema = z.enum([">=", "<=", ">", "<", "==", "!="]);
export type TaskOp = z.infer<typeof TaskOpSchema>;

/**
 * Declarative completion check for an explore screen.
 * The player evaluates `metric <op> value` against the widget's live metric,
 * e.g. `{ metric: "F", op: ">=", value: 0.009 }`.
 */
export const TaskSchema = z.strictObject({
  description: z.string().trim().min(1).max(200),
  metric: z.string().trim().min(1).max(32),
  op: TaskOpSchema,
  value: z.number(),
});

export type Task = z.infer<typeof TaskSchema>;
