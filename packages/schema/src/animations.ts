import { z } from "zod";

/**
 * Explanatory animations shown on `explain` screens alongside the text.
 * Each kind is a smooth, live SVG animation with an optional caption.
 */
function animation<K extends string>(kind: K) {
  return z.strictObject({
    kind: z.literal(kind),
    caption: z.string().trim().min(1).max(180).optional(),
  });
}

export const ANIMATION_KINDS = [
  "circuitFlow",
  "parallelFlow",
  "coulombForce",
  "fieldLines",
  "fluxSurface",
  "potentialHill",
  "capacitorCharge",
  "magneticField",
  "magneticDomains",
  "chargeDeflect",
  "magnetCoil",
  "acWave",
  "lcrResonance",
  "emWave",
  "spectrumBands",
  "lensRays",
  "doubleSlit",
  "polariserFilter",
  "driftVelocity",
  "batteryPump",
  "resistanceWire",
  "powerBulb",
  "phasor",
  "equipotential",
  "dipoleField",
  "hysteresisLoop",
  "cyclotronSpiral",
  "lensImage",
  "rippleTank",
  "singleSlit",
  "polarisedWave",
  "chargeBasics",
] as const;

export const AnimationSchema = z.discriminatedUnion("kind", [
  animation("circuitFlow"),
  animation("parallelFlow"),
  animation("coulombForce"),
  animation("fieldLines"),
  animation("fluxSurface"),
  animation("potentialHill"),
  animation("capacitorCharge"),
  animation("magneticField"),
  animation("magneticDomains"),
  animation("chargeDeflect"),
  animation("magnetCoil"),
  animation("acWave"),
  animation("lcrResonance"),
  animation("emWave"),
  animation("spectrumBands"),
  animation("lensRays"),
  animation("doubleSlit"),
  animation("polariserFilter"),
  animation("driftVelocity"),
  animation("batteryPump"),
  animation("resistanceWire"),
  animation("powerBulb"),
  animation("phasor"),
  animation("equipotential"),
  animation("dipoleField"),
  animation("hysteresisLoop"),
  animation("cyclotronSpiral"),
  animation("lensImage"),
  animation("rippleTank"),
  animation("singleSlit"),
  animation("polarisedWave"),
  animation("chargeBasics"),
]);

export type Animation = z.infer<typeof AnimationSchema>;
export type AnimationKind = (typeof ANIMATION_KINDS)[number];
