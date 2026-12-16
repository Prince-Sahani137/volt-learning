import { describe, expect, it } from "vitest";
import {
  capacitiveReactance,
  inductiveReactance,
  instantaneousVoltage,
  impedance,
  periodMs,
  phaseAngleDeg,
  resonantFrequencyHz,
  rmsCurrent,
  rmsFromPeak,
} from "./ac";

describe("alternating current helpers", () => {
  it("converts peak to RMS and period from frequency", () => {
    expect(rmsFromPeak(170)).toBeCloseTo(120.21, 2);
    expect(rmsFromPeak(311)).toBeCloseTo(219.91, 2);
    expect(periodMs(50)).toBeCloseTo(20, 9);
  });

  it("evaluates instantaneous sine voltage", () => {
    expect(instantaneousVoltage(311, 50, 1000 / 600)).toBeCloseTo(155.5, 6);
    expect(instantaneousVoltage(100, 50, 5)).toBeCloseTo(100, 9);
    expect(instantaneousVoltage(100, 50, 10)).toBeCloseTo(0, 9);
  });
});

describe("series LCR helpers", () => {
  it("computes reactances and impedance", () => {
    expect(inductiveReactance(50, 0.05)).toBeCloseTo(15.708, 3);
    expect(capacitiveReactance(50, 10)).toBeCloseTo(318.31, 2);
    expect(impedance(30, 60, 20)).toBeCloseTo(50, 9);
    expect(impedance(10, 100, 100)).toBeCloseTo(10, 9);
  });

  it("finds resonance and phase angle", () => {
    expect(resonantFrequencyHz(0.05, 10)).toBeCloseTo(225.08, 2);
    expect(resonantFrequencyHz(0.08, 20)).toBeCloseTo(125.82, 2);
    expect(phaseAngleDeg(30, 60, 20)).toBeCloseTo(53.13, 2);
    expect(phaseAngleDeg(10, 50, 50)).toBeCloseTo(0, 9);
  });

  it("gives maximum current at resonance", () => {
    expect(rmsCurrent(10, 10, 70.686, 70.736)).toBeCloseTo(1, 3);
    expect(rmsCurrent(200, 30, 60, 20)).toBeCloseTo(4, 9);
  });
});
