import type { Animation, AnimationKind } from "@volt/schema";
import type { ComponentType } from "react";
import {
  AcWave,
  BatteryPump,
  CapacitorCharge,
  CircuitFlow,
  DriftVelocity,
  LcrResonance,
  ParallelFlow,
  Phasor,
  PowerBulb,
  ResistanceWire,
} from "./CircuitAnims";
import {
  ChargeDeflect,
  CoulombForce,
  CyclotronSpiral,
  DipoleField,
  Equipotential,
  FieldLines,
  FluxSurface,
  HysteresisLoop,
  MagnetCoil,
  MagneticDomains,
  MagneticField,
  PotentialHill,
} from "./FieldAnims";
import {
  DoubleSlit,
  EmWave,
  LensImage,
  LensRays,
  PolarisedWave,
  PolariserFilter,
  RippleTank,
  SingleSlit,
  SpectrumBands,
} from "./WaveOpticsAnims";
import { ChargeBasics } from "./IntroAnims";

const ANIMATIONS: Record<AnimationKind, ComponentType> = {
  circuitFlow: CircuitFlow,
  parallelFlow: ParallelFlow,
  driftVelocity: DriftVelocity,
  batteryPump: BatteryPump,
  resistanceWire: ResistanceWire,
  powerBulb: PowerBulb,
  coulombForce: CoulombForce,
  fieldLines: FieldLines,
  fluxSurface: FluxSurface,
  potentialHill: PotentialHill,
  equipotential: Equipotential,
  capacitorCharge: CapacitorCharge,
  magneticField: MagneticField,
  dipoleField: DipoleField,
  magneticDomains: MagneticDomains,
  hysteresisLoop: HysteresisLoop,
  chargeDeflect: ChargeDeflect,
  cyclotronSpiral: CyclotronSpiral,
  magnetCoil: MagnetCoil,
  acWave: AcWave,
  phasor: Phasor,
  lcrResonance: LcrResonance,
  emWave: EmWave,
  spectrumBands: SpectrumBands,
  lensRays: LensRays,
  lensImage: LensImage,
  doubleSlit: DoubleSlit,
  rippleTank: RippleTank,
  singleSlit: SingleSlit,
  polarisedWave: PolarisedWave,
  polariserFilter: PolariserFilter,
  chargeBasics: ChargeBasics,
};

/**
 * Renders a smooth, live SVG explanation on a dark cinematic stage.
 * Motion is driven by requestAnimationFrame; it pauses offscreen and starts
 * paused for visitors who prefer reduced motion.
 */
export function AnimationFigure({ animation }: { animation: Animation }) {
  const Component = ANIMATIONS[animation.kind];
  return (
    <figure
      data-animation={animation.kind}
      className="mb-4 overflow-hidden rounded-2xl border-2 border-ink/10 bg-white p-2.5 shadow-sm dark:border-white/10 dark:bg-ink-soft sm:p-4"
    >
      <div className="mx-auto max-w-2xl">
        <Component />
      </div>
      {animation.caption ? (
        <figcaption className="mt-2 text-center text-xs font-bold leading-snug text-ink/65 dark:text-cream/65 sm:text-sm">
          {animation.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
