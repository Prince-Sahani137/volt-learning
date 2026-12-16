/** Physics helpers for a charged particle in a uniform magnetic field. */

export const ELEMENTARY_CHARGE = 1.6e-19;
export const PROTON_MASS = 1.67e-27;

/**
 * Magnetic force on a charge moving at `speedMillion` (10^6 m/s) through a
 * field `fieldTesla`, with `angleDeg` between velocity and field. Defaults are
 * a proton moving perpendicular to the field.
 */
export function magneticForce(
  speedMillion: number,
  fieldTesla: number,
  angleDeg = 90,
  charge = ELEMENTARY_CHARGE,
): number {
  const radians = (angleDeg * Math.PI) / 180;
  return Math.abs(charge) * speedMillion * 1e6 * fieldTesla * Math.sin(radians);
}

/** Radius of the circular path in metres for motion perpendicular to B. */
export function orbitRadius(
  speedMillion: number,
  fieldTesla: number,
  mass = PROTON_MASS,
  charge = ELEMENTARY_CHARGE,
): number {
  if (fieldTesla <= 0 || charge === 0) return Infinity;
  return (mass * speedMillion * 1e6) / (Math.abs(charge) * fieldTesla);
}

/** Time for one full circle in seconds. */
export function orbitPeriod(fieldTesla: number, mass = PROTON_MASS, charge = ELEMENTARY_CHARGE): number {
  if (fieldTesla <= 0 || charge === 0) return Infinity;
  return (2 * Math.PI * mass) / (Math.abs(charge) * fieldTesla);
}
