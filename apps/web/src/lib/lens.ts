/** Thin-lens helpers using the Cartesian sign convention (cm in, cm out). */

/** Image distance for a signed object distance and a positive focal length. */
export function imageDistance(objectDistance: number, focalLength: number): number {
  const denominator = objectDistance + focalLength;
  if (Math.abs(denominator) < 1e-9) return Infinity;
  return (objectDistance * focalLength) / denominator;
}

/** Transverse magnification m = v/u. Negative means a real, inverted image. */
export function magnification(image: number, object: number): number {
  if (object === 0) return Infinity;
  return image / object;
}

/** Power of a lens in dioptres from its focal length in centimetres. */
export function lensPower(focalLengthCm: number): number {
  if (focalLengthCm === 0) return Infinity;
  return 100 / focalLengthCm;
}

/** Combined power of thin lenses in contact, in dioptres. */
export function combinedPower(...powers: number[]): number {
  return powers.reduce((sum, power) => sum + power, 0);
}
