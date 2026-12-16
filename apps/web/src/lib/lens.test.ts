import { describe, expect, it } from "vitest";
import { combinedPower, imageDistance, lensPower, magnification } from "./lens";

describe("thin lens helpers", () => {
  it("forms a real image beyond the focal point", () => {
    const v = imageDistance(-30, 10);
    expect(v).toBeCloseTo(15, 9);
    expect(magnification(v, -30)).toBeCloseTo(-0.5, 9);
  });

  it("forms a virtual upright image inside the focal length", () => {
    const v = imageDistance(-5, 10);
    expect(v).toBeCloseTo(-10, 9);
    expect(magnification(v, -5)).toBeCloseTo(2, 9);
  });

  it("gives unit magnification at twice the focal length", () => {
    const v = imageDistance(-20, 10);
    expect(v).toBeCloseTo(20, 9);
    expect(magnification(v, -20)).toBeCloseTo(-1, 9);
  });

  it("reports an image at infinity for an object at the focal point", () => {
    expect(imageDistance(-10, 10)).toBe(Infinity);
  });

  it("converts focal length to power and adds powers in contact", () => {
    expect(lensPower(25)).toBeCloseTo(4, 9);
    expect(combinedPower(lensPower(10), lensPower(-20))).toBeCloseTo(5, 9);
  });
});
