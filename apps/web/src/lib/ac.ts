/** Physics helpers for alternating current and series LCR circuits. */

export const TWO_PI = 2 * Math.PI;

export function rmsFromPeak(peak: number): number {
  return peak / Math.SQRT2;
}

export function periodMs(freqHz: number): number {
  return freqHz > 0 ? 1000 / freqHz : Infinity;
}

export function instantaneousVoltage(peak: number, freqHz: number, timeMs: number): number {
  return peak * Math.sin(TWO_PI * freqHz * (timeMs / 1000));
}

export function inductiveReactance(freqHz: number, inductanceH: number): number {
  return TWO_PI * freqHz * inductanceH;
}

/** Capacitive reactance from frequency (Hz) and capacitance (µF). */
export function capacitiveReactance(freqHz: number, capacitanceUf: number): number {
  const c = capacitanceUf * 1e-6;
  if (freqHz <= 0 || c <= 0) return Infinity;
  return 1 / (TWO_PI * freqHz * c);
}

export function impedance(r: number, xl: number, xc: number): number {
  return Math.hypot(r, xl - xc);
}

/** Resonant frequency in Hz from inductance (H) and capacitance (µF). */
export function resonantFrequencyHz(inductanceH: number, capacitanceUf: number): number {
  const c = capacitanceUf * 1e-6;
  if (inductanceH <= 0 || c <= 0) return Infinity;
  return 1 / (TWO_PI * Math.sqrt(inductanceH * c));
}

/** Phase angle in degrees; positive means voltage leads current (inductive). */
export function phaseAngleDeg(r: number, xl: number, xc: number): number {
  return (Math.atan2(xl - xc, r) * 180) / Math.PI;
}

export function rmsCurrent(voltageRms: number, r: number, xl: number, xc: number): number {
  const z = impedance(r, xl, xc);
  return z > 0 ? voltageRms / z : Infinity;
}
