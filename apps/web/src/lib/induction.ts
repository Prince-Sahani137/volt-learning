/** Physics helpers for electromagnetic induction and Lenz's law. */

export type InductionDirection = "towards" | "away";
export type MagnetPole = "N" | "S";
export type MagnetMotion = "towards" | "away" | "stationary";

/** Illustrative lab constant: EMF in mV per turn per (m/s) of magnet speed. */
export const EMF_MV_PER_TURN_SPEED = 0.01;

/** Signed induced EMF in millivolts: positive when the magnet moves towards the coil. */
export function inducedEmfMv(turns: number, speed: number, direction: InductionDirection): number {
  const sign = direction === "towards" ? 1 : -1;
  return sign * turns * speed * EMF_MV_PER_TURN_SPEED;
}

export interface LenzResult {
  /** True when the coil face nearest the magnet is a north pole. */
  faceNorth: boolean;
  /** True when the coil repels the magnet (magnet approaching). */
  repel: boolean;
  /** Induced current strength as a percentage (0 when nothing moves). */
  currentPercent: number;
}

/** Induced polarity and force on the magnet from Lenz's law. */
export function lenzEffect(pole: MagnetPole, motion: MagnetMotion, speed: number): LenzResult {
  if (motion === "stationary" || speed <= 0) {
    return { faceNorth: false, repel: false, currentPercent: 0 };
  }
  const faceNorth = (motion === "towards" && pole === "N") || (motion === "away" && pole === "S");
  const repel = motion === "towards";
  const currentPercent = Math.min(100, Math.max(0, speed * 50));
  return { faceNorth, repel, currentPercent };
}
