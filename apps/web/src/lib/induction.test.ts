import { describe, expect, it } from "vitest";
import { inducedEmfMv, lenzEffect } from "./induction";

describe("induced EMF", () => {
  it("scales with turns and speed", () => {
    expect(inducedEmfMv(300, 1, "towards")).toBeCloseTo(3, 9);
    expect(inducedEmfMv(150, 2, "towards")).toBeCloseTo(3, 9);
    expect(inducedEmfMv(200, 1, "away")).toBeCloseTo(-2, 9);
  });

  it("is zero when the magnet is still", () => {
    expect(inducedEmfMv(500, 0, "towards")).toBe(0);
  });
});

describe("Lenz's law", () => {
  it("repels an approaching pole with the same polarity on the near face", () => {
    expect(lenzEffect("N", "towards", 1)).toEqual({ faceNorth: true, repel: true, currentPercent: 50 });
    expect(lenzEffect("S", "towards", 1)).toEqual({ faceNorth: false, repel: true, currentPercent: 50 });
  });

  it("attracts a receding pole with the opposite polarity on the near face", () => {
    expect(lenzEffect("N", "away", 1)).toEqual({ faceNorth: false, repel: false, currentPercent: 50 });
    expect(lenzEffect("S", "away", 1)).toEqual({ faceNorth: true, repel: false, currentPercent: 50 });
  });

  it("produces no current when stationary or at zero speed", () => {
    expect(lenzEffect("N", "stationary", 1)).toEqual({ faceNorth: false, repel: false, currentPercent: 0 });
    expect(lenzEffect("N", "towards", 0)).toEqual({ faceNorth: false, repel: false, currentPercent: 0 });
  });
});
