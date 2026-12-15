import { describe, expect, it } from "vitest";
import { formatNumber, isCloseToSlip, parseNumericInput } from "./numeric";

describe("parseNumericInput", () => {
  it("reads plain decimals and integers", () => {
    expect(parseNumericInput("200")).toBe(200);
    expect(parseNumericInput(" 0.6 ")).toBe(0.6);
    expect(parseNumericInput("-200")).toBe(-200);
    expect(parseNumericInput(".5")).toBe(0.5);
  });

  it("reads e-notation and unicode minus sign", () => {
    expect(parseNumericInput("2.7e6")).toBe(2.7e6);
    expect(parseNumericInput("3.2e-17")).toBeCloseTo(3.2e-17);
    expect(parseNumericInput("−200")).toBe(-200);
  });

  it("reads textbook × 10^n forms including superscripts and spaces", () => {
    expect(parseNumericInput("2.7 × 10^6")).toBe(2.7e6);
    expect(parseNumericInput("1.125 x 10^6")).toBe(1.125e6);
    expect(parseNumericInput("2.7×10⁻¹⁷")).toBeCloseTo(2.7e-17);
    expect(parseNumericInput("9*10^-3")).toBeCloseTo(0.009);
    expect(parseNumericInput("3 × 10-4")).toBeCloseTo(3e-4);
  });

  it("strips thousands separators", () => {
    expect(parseNumericInput("1,500")).toBe(1500);
  });

  it("rejects text and incomplete expressions", () => {
    expect(parseNumericInput("")).toBeNull();
    expect(parseNumericInput("abc")).toBeNull();
    expect(parseNumericInput("10^")).toBeNull();
    expect(parseNumericInput("2 x 10^")).toBeNull();
    expect(parseNumericInput("2 10^3")).toBeNull();
  });
});

describe("isCloseToSlip", () => {
  it("matches near a known slip and ignores unrelated values", () => {
    expect(isCloseToSlip(-200, -200)).toBe(true);
    expect(isCloseToSlip(-199, -200)).toBe(true);
    expect(isCloseToSlip(200, -200)).toBe(false);
    expect(isCloseToSlip(0.09, 0.9)).toBe(false);
  });
});

describe("formatNumber", () => {
  it("formats small, ordinary and large values", () => {
    expect(formatNumber(0)).toBe("0");
    expect(formatNumber(0.6)).toBe("0.6");
    expect(formatNumber(2.7e6)).toBe("2.70 × 10^6");
    expect(formatNumber(3.2e-17)).toBe("3.20 × 10^−17");
  });
});
