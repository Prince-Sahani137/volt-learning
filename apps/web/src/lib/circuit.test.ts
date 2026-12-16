import { describe, expect, it } from "vitest";
import { solveCircuit } from "./circuit";

describe("solveCircuit", () => {
  it("solves a single resistor from Ohm's law", () => {
    const result = solveCircuit({ mode: "single", r1: 12, r2: 4, voltage: 6 });
    expect(result.req).toBe(12);
    expect(result.current).toBeCloseTo(0.5, 9);
    expect(result.terminalV).toBeCloseTo(6, 9);
    expect(result.power).toBeCloseTo(3, 9);
  });

  it("adds resistors in series", () => {
    const result = solveCircuit({ mode: "series", r1: 2, r2: 4, voltage: 12 });
    expect(result.req).toBe(6);
    expect(result.current).toBeCloseTo(2, 9);
    expect(result.v1).toBeCloseTo(4, 9);
    expect(result.v2).toBeCloseTo(8, 9);
    expect(result.power).toBeCloseTo(24, 9);
  });

  it("combines resistors in parallel", () => {
    const result = solveCircuit({ mode: "parallel", r1: 6, r2: 3, voltage: 12 });
    expect(result.req).toBeCloseTo(2, 9);
    expect(result.current).toBeCloseTo(6, 9);
    expect(result.v1).toBeCloseTo(12, 9);
    expect(result.v2).toBeCloseTo(12, 9);
    expect(result.power).toBeCloseTo(72, 9);
  });

  it("drops voltage across internal resistance", () => {
    const result = solveCircuit({ mode: "single", r1: 4, r2: 1, voltage: 6, internalResistance: 2 });
    expect(result.total).toBe(6);
    expect(result.current).toBeCloseTo(1, 9);
    expect(result.terminalV).toBeCloseTo(4, 9);
    expect(result.power).toBeCloseTo(4, 9);
  });

  it("treats parallel p.d. as the terminal voltage with internal resistance", () => {
    const result = solveCircuit({ mode: "parallel", r1: 6, r2: 3, voltage: 12, internalResistance: 1 });
    expect(result.req).toBeCloseTo(2, 9);
    expect(result.current).toBeCloseTo(4, 9);
    expect(result.terminalV).toBeCloseTo(8, 9);
    expect(result.v1).toBeCloseTo(8, 9);
  });
});
