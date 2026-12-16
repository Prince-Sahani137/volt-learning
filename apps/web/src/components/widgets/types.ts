import type { Widget } from "@volt/schema";

export interface WidgetProps<W extends Widget = Widget> {
  widget: W;
  onChange: (metrics: Record<string, number>) => void;
}

export type CoulombGraphWidget = Extract<Widget, { kind: "coulombGraph" }>;
export type ChargeSandboxWidget = Extract<Widget, { kind: "chargeSandbox" }>;
export type VectorAdderWidget = Extract<Widget, { kind: "vectorAdder" }>;
export type FluxCanvasWidget = Extract<Widget, { kind: "fluxCanvas" }>;
export type GaussSheetWidget = Extract<Widget, { kind: "gaussSheet" }>;
export type ForceBalanceWidget = Extract<Widget, { kind: "forceBalance" }>;
export type ChargeShareWidget = Extract<Widget, { kind: "chargeShare" }>;
export type NullPointWidget = Extract<Widget, { kind: "nullPoint" }>;
export type FluxTiltWidget = Extract<Widget, { kind: "fluxTilt" }>;
export type PotentialMapWidget = Extract<Widget, { kind: "potentialMap" }>;
export type CapacitorLabWidget = Extract<Widget, { kind: "capacitorLab" }>;
export type CircuitLabWidget = Extract<Widget, { kind: "circuitLab" }>;
export type MagneticForceWidget = Extract<Widget, { kind: "magneticForce" }>;
export type LensLabWidget = Extract<Widget, { kind: "lensLab" }>;
export type InterferenceLabWidget = Extract<Widget, { kind: "interferenceLab" }>;
export type PolariserLabWidget = Extract<Widget, { kind: "polariserLab" }>;
export type MagnetFieldWidget = Extract<Widget, { kind: "magnetField" }>;
export type DipNeedleWidget = Extract<Widget, { kind: "dipNeedle" }>;
export type InductionLabWidget = Extract<Widget, { kind: "inductionLab" }>;
export type LenzLabWidget = Extract<Widget, { kind: "lenzLab" }>;
export type AcScopeWidget = Extract<Widget, { kind: "acScope" }>;
export type LcrLabWidget = Extract<Widget, { kind: "lcrLab" }>;
export type EmWaveLabWidget = Extract<Widget, { kind: "emWaveLab" }>;
export type SpectrumLabWidget = Extract<Widget, { kind: "spectrumLab" }>;

export function formatForce(newtons: number): string {
  if (newtons === 0) return "0 N";
  if (newtons >= 1) return `${newtons.toFixed(2)} N`;
  if (newtons >= 1e-3) return `${(newtons * 1e3).toFixed(2)} mN`;
  return `${(newtons * 1e6).toFixed(1)} µN`;
}
