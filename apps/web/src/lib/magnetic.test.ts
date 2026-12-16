import { describe, expect, it } from "vitest";
import { magneticForce, orbitPeriod, orbitRadius } from "./magnetic";

describe("magnetic helpers", () => {
  it("computes the force on a proton moving perpendicular to B", () => {
    expect(magneticForce(2, 0.5)).toBeCloseTo(1.6e-13, 20);
    expect(magneticForce(4, 0.2)).toBeCloseTo(1.28e-13, 20);
  });

  it("includes sin(theta) when the velocity is tilted", () => {
    expect(magneticForce(4, 0.2, 30)).toBeCloseTo(6.4e-14, 20);
    expect(magneticForce(4, 0.2, 0)).toBe(0);
  });

  it("computes the orbit radius of a proton", () => {
    expect(orbitRadius(2, 0.5)).toBeCloseTo(0.04175, 5);
    expect(orbitRadius(4, 0.4)).toBeCloseTo(0.104375, 5);
  });

  it("computes the cyclotron period independently of speed", () => {
    expect(orbitPeriod(0.5)).toBeCloseTo(1.312e-7, 10);
  });
});
