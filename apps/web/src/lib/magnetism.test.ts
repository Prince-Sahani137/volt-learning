import { describe, expect, it } from "vitest";
import { axialFieldMicroTesla, dipAngleDeg, equatorialFieldMicroTesla, totalFieldMicroTesla } from "./magnetism";

describe("bar magnet fields", () => {
  it("gives 25 µT on the axis and 12.5 µT on the equator at 20 cm for M = 1 A m²", () => {
    expect(axialFieldMicroTesla(1, 20)).toBeCloseTo(25, 9);
    expect(equatorialFieldMicroTesla(1, 20)).toBeCloseTo(12.5, 9);
  });

  it("makes the axial field twice the equatorial field at the same distance", () => {
    for (const r of [10, 20, 35, 60]) {
      expect(axialFieldMicroTesla(0.8, r)).toBeCloseTo(2 * equatorialFieldMicroTesla(0.8, r), 9);
    }
  });

  it("falls as the inverse cube of distance", () => {
    expect(axialFieldMicroTesla(1, 40)).toBeCloseTo(axialFieldMicroTesla(1, 20) / 8, 9);
  });
});

describe("Earth's magnetic components", () => {
  it("computes the dip angle from horizontal and vertical components", () => {
    expect(dipAngleDeg(20, 20)).toBeCloseTo(45, 9);
    expect(dipAngleDeg(18, 18 * Math.sqrt(3))).toBeCloseTo(60, 9);
    expect(dipAngleDeg(24, 0)).toBeCloseTo(0, 9);
    expect(dipAngleDeg(0, 24)).toBeCloseTo(90, 9);
  });

  it("computes the total field magnitude", () => {
    expect(totalFieldMicroTesla(24, 32)).toBeCloseTo(40, 9);
  });
});
