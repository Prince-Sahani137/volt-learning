/** Physics helpers for the two-pan Coulomb balance widget. */

export const COULOMB_K = 9e9;

/** Force in newtons between charges in microcoulombs at separation r in metres. */
export function coulombForce(q1: number, q2: number, r: number): number {
  return (COULOMB_K * Math.abs(q1 * q2) * 1e-12) / (r * r);
}

/** True when two force magnitudes agree within a relative tolerance. */
export function forcesBalanced(left: number, right: number, tolerance = 0.02): boolean {
  const bigger = Math.max(left, right);
  if (!Number.isFinite(bigger) || bigger <= 0) return false;
  return Math.abs(left - right) / bigger <= tolerance;
}

export interface BalancePuzzle {
  mode: "distance" | "charge";
  left: { q1: number; q2: number; r: number };
  /** The fixed partner charge on the right pan (µC). */
  rightCharge: number;
  /** Fixed separation on the right pan in charge mode (m). */
  rightR: number;
}

/**
 * The adjustable value that levels the beam: separation in metres for
 * `distance` mode, charge in microcoulombs for `charge` mode.
 * Returns null when the puzzle has no finite solution.
 */
export function balanceTarget(puzzle: BalancePuzzle): number | null {
  const { mode, left, rightCharge, rightR } = puzzle;
  const leftProduct = Math.abs(left.q1 * left.q2);
  const rightProduct = Math.abs(rightCharge);

  if (leftProduct === 0 || rightProduct === 0 || left.r <= 0 || rightR <= 0) return null;

  if (mode === "distance") {
    // k q1 q2 / left.r² = k qc² / r²
    return (left.r * Math.sqrt(rightProduct)) / Math.sqrt(leftProduct);
  }

  // k q1 q2 / left.r² = k q qc / rightR²
  return (leftProduct * rightR * rightR) / (left.r * left.r * rightProduct);
}
