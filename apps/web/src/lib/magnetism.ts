/** Physics helpers for bar magnets and Earth's magnetism. */

export const MU0_OVER_4PI = 1e-7;

/** Axial field of a short bar magnet in microtesla. `moment` is in A m², `distanceCm` in cm. */
export function axialFieldMicroTesla(moment: number, distanceCm: number): number {
  const r = distanceCm / 100;
  if (r <= 0) return Infinity;
  return ((MU0_OVER_4PI * 2 * moment) / r ** 3) * 1e6;
}

/** Equatorial field of a short bar magnet in microtesla. */
export function equatorialFieldMicroTesla(moment: number, distanceCm: number): number {
  const r = distanceCm / 100;
  if (r <= 0) return Infinity;
  return ((MU0_OVER_4PI * moment) / r ** 3) * 1e6;
}

export function totalFieldMicroTesla(bh: number, bv: number): number {
  return Math.hypot(bh, bv);
}

/** Dip angle in degrees from horizontal and vertical components of Earth's field. */
export function dipAngleDeg(bh: number, bv: number): number {
  return (Math.atan2(bv, bh) * 180) / Math.PI;
}
