import { describe, expect, it } from "vitest";
import { balanceTarget, coulombForce, forcesBalanced } from "./forceBalance";

describe("coulombForce", () => {
  it("uses microcoulombs and metres", () => {
    expect(coulombForce(1, 1, 1)).toBeCloseTo(9e-3, 12);
    expect(coulombForce(1, 1, 2)).toBeCloseTo(2.25e-3, 12);
    expect(coulombForce(2, 3, 0.3)).toBeCloseTo(0.6, 12);
  });

  it("ignores sign and squares the distance", () => {
    expect(coulombForce(-2, 3, 0.5)).toBeCloseTo(coulombForce(2, -3, 0.5), 12);
    expect(coulombForce(1, 1, 0.5)).toBeCloseTo(4 * coulombForce(1, 1, 1), 12);
  });
});

describe("forcesBalanced", () => {
  it("accepts forces within the relative tolerance", () => {
    expect(forcesBalanced(36e-3, 36e-3)).toBe(true);
    expect(forcesBalanced(36e-3, 35.5e-3)).toBe(true);
    expect(forcesBalanced(36e-3, 30e-3)).toBe(false);
  });

  it("treats zero or invalid forces as unbalanced", () => {
    expect(forcesBalanced(0, 0)).toBe(false);
    expect(forcesBalanced(Number.NaN, 1)).toBe(false);
  });
});

describe("balanceTarget", () => {
  it("finds the separation in distance mode", () => {
    expect(balanceTarget({ mode: "distance", left: { q1: 2, q2: 2, r: 1 }, rightCharge: 1, rightR: 1 })).toBeCloseTo(
      0.5,
      12,
    );
    expect(balanceTarget({ mode: "distance", left: { q1: 1, q2: 1, r: 2 }, rightCharge: 1, rightR: 1 })).toBeCloseTo(
      2,
      12,
    );
  });

  it("finds the charge in charge mode", () => {
    expect(balanceTarget({ mode: "charge", left: { q1: 2, q2: 3, r: 1 }, rightCharge: 1, rightR: 1 })).toBeCloseTo(
      6,
      12,
    );
    expect(balanceTarget({ mode: "charge", left: { q1: 4, q2: 1, r: 2 }, rightCharge: 2, rightR: 1 })).toBeCloseTo(
      0.5,
      12,
    );
  });

  it("returns null for unsolvable puzzles", () => {
    expect(balanceTarget({ mode: "distance", left: { q1: 0, q2: 2, r: 1 }, rightCharge: 1, rightR: 1 })).toBeNull();
    expect(balanceTarget({ mode: "charge", left: { q1: 1, q2: 1, r: 1 }, rightCharge: 0, rightR: 1 })).toBeNull();
  });
});
