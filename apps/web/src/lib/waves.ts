/** Physics helpers for Young's double slit and Malus's law. */

/** Fringe width in millimetres from wavelength (nm), slit gap (mm) and screen distance (m). */
export function fringeWidthMm(wavelengthNm: number, slitSeparationMm: number, screenDistanceM: number): number {
  if (slitSeparationMm <= 0) return Infinity;
  return (wavelengthNm * screenDistanceM) / (slitSeparationMm * 1000);
}

/** Intensity transmitted by an analyser at `angleDeg` to the polariser, as a percentage. */
export function malusIntensity(angleDeg: number, incident = 100): number {
  const radians = (angleDeg * Math.PI) / 180;
  return incident * Math.cos(radians) ** 2;
}
