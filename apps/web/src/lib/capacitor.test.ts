import { describe, expect, it } from "vitest";
import { capacitancePf, chargePc, energyPj, fieldKvPerM, withinRelative } from "./capacitor";

describe("capacitor helpers", () => {
  it("computes a parallel-plate capacitance in pF", () => {
    expect(capacitancePf(0.02, 2)).toBeCloseTo(88.54, 1);
    expect(capacitancePf(0.02, 1)).toBeCloseTo(177.08, 1);
    expect(capacitancePf(0.01, 2)).toBeCloseTo(44.27, 1);
  });

  it("multiplies capacitance by the dielectric constant", () => {
    expect(capacitancePf(0.02, 2, 3)).toBeCloseTo(265.62, 1);
    expect(capacitancePf(0.02, 2, 1)).toBeCloseTo(capacitancePf(0.02, 2), 9);
  });

  it("computes charge and stored energy", () => {
    const c = 100;
    expect(chargePc(c, 12)).toBe(1200);
    expect(energyPj(c, 12)).toBeCloseTo(7200, 9);
    expect(energyPj(c, 0)).toBe(0);
  });

  it("computes the field between the plates", () => {
    expect(fieldKvPerM(12, 2)).toBeCloseTo(6, 9);
    expect(fieldKvPerM(10, 2.5)).toBeCloseTo(4, 9);
  });

  it("compares against a relative tolerance", () => {
    expect(withinRelative(177, 177.08)).toBe(true);
    expect(withinRelative(177, 182)).toBe(false);
    expect(withinRelative(0, 0)).toBe(true);
  });
});
