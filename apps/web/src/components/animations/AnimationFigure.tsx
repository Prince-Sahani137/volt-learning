import type { Animation, AnimationKind } from "@volt/schema";
import type { ComponentType } from "react";
import {
  AcWave,
  CapacitorCharge,
  ChargeDeflect,
  CircuitFlow,
  CoulombForce,
  FieldLines,
  FluxSurface,
  LcrResonance,
  MagnetCoil,
  MagneticDomains,
  MagneticField,
  ParallelFlow,
  PotentialHill,
} from "./ElectricityAnims";
import { DoubleSlit, EmWave, LensRays, PolariserFilter, SpectrumBands } from "./WaveAnims";

const ANIMATIONS: Record<AnimationKind, ComponentType> = {
  circuitFlow: CircuitFlow,
  parallelFlow: ParallelFlow,
  coulombForce: CoulombForce,
  fieldLines: FieldLines,
  fluxSurface: FluxSurface,
  potentialHill: PotentialHill,
  capacitorCharge: CapacitorCharge,
  magneticField: MagneticField,
  magneticDomains: MagneticDomains,
  chargeDeflect: ChargeDeflect,
  magnetCoil: MagnetCoil,
  acWave: AcWave,
  lcrResonance: LcrResonance,
  emWave: EmWave,
  spectrumBands: SpectrumBands,
  lensRays: LensRays,
  doubleSlit: DoubleSlit,
  polariserFilter: PolariserFilter,
};

/**
 * Renders an explanatory SVG animation alongside an `explain` screen's text.
 * Motion stops automatically when the user prefers reduced motion.
 */
export function AnimationFigure({ animation }: { animation: Animation }) {
  const Component = ANIMATIONS[animation.kind];
  return (
    <figure
      data-animation={animation.kind}
      className="mb-4 overflow-hidden rounded-2xl border-2 border-ink/10 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-ink-soft sm:p-4"
    >
      <div className="mx-auto max-w-md">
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
