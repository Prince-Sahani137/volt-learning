import { describe, expect, it } from "vitest";
import { fringeWidthMm, malusIntensity } from "./waves";

describe("wave optics helpers", () => {
  it("computes the fringe width of a double slit", () => {
    expect(fringeWidthMm(600, 0.3, 1)).toBeCloseTo(2, 9);
    expect(fringeWidthMm(500, 0.25, 2)).toBeCloseTo(4, 9);
    expect(fringeWidthMm(600, 0.3, 2)).toBeCloseTo(4, 9);
  });

  it("applies Malus's law", () => {
    expect(malusIntensity(0)).toBeCloseTo(100, 9);
    expect(malusIntensity(60)).toBeCloseTo(25, 9);
    expect(malusIntensity(45)).toBeCloseTo(50, 9);
    expect(malusIntensity(90)).toBeCloseTo(0, 9);
  });
});
