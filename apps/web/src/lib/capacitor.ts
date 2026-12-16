/** Physics helpers for the parallel-plate capacitor widget. */

export const EPSILON_0 = 8.854e-12;

/** Capacitance in picofarads for area in m², gap in mm and dielectric constant K. */
export function capacitancePf(area: number, gapMm: number, k = 1): number {
  if (area <= 0 || gapMm <= 0) return 0;
  return ((EPSILON_0 * k * area) / (gapMm / 1000)) * 1e12;
}

/** Charge in picocoulombs for a capacitance in pF and voltage in volts. */
export function chargePc(capacitance: number, voltage: number): number {
  return capacitance * voltage;
}

/** Stored energy in picojoules for a capacitance in pF and voltage in volts. */
export function energyPj(capacitance: number, voltage: number): number {
  return 0.5 * capacitance * voltage * voltage;
}

/** Uniform field in kV/m for a voltage and a gap in mm. */
export function fieldKvPerM(voltage: number, gapMm: number): number {
  if (gapMm <= 0) return 0;
  return voltage / gapMm;
}

/** True when a measured value is within a relative tolerance of the target. */
export function withinRelative(value: number, target: number, tolerance = 0.02): boolean {
  const scale = Math.max(Math.abs(target), 1e-9);
  return Math.abs(value - target) / scale <= tolerance;
}
