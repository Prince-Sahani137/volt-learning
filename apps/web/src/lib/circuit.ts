/** Physics helpers for the resistor circuit widget. */

export type CircuitMode = "single" | "series" | "parallel";

export interface CircuitSpec {
  mode: CircuitMode;
  r1: number;
  r2: number;
  voltage: number;
  internalResistance?: number;
}

export interface CircuitResult {
  /** External equivalent resistance in ohms. */
  req: number;
  /** Total resistance including the cell's internal resistance. */
  total: number;
  /** Current drawn from the cell in amperes. */
  current: number;
  /** Terminal potential difference in volts. */
  terminalV: number;
  /** Potential difference across R1 in volts. */
  v1: number;
  /** Potential difference across R2 in volts (0 in single mode). */
  v2: number;
  /** Power dissipated in the external resistors in watts. */
  power: number;
}

export function solveCircuit({ mode, r1, r2, voltage, internalResistance = 0 }: CircuitSpec): CircuitResult {
  const safeR1 = Math.max(r1, 0.01);
  const safeR2 = Math.max(r2, 0.01);
  const r = Math.max(internalResistance, 0);

  let req: number;
  if (mode === "series") req = safeR1 + safeR2;
  else if (mode === "parallel") req = (safeR1 * safeR2) / (safeR1 + safeR2);
  else req = safeR1;

  const total = req + r;
  const current = total > 0 ? voltage / total : 0;
  const terminalV = voltage - current * r;

  let v1: number;
  let v2: number;
  if (mode === "series") {
    v1 = current * safeR1;
    v2 = current * safeR2;
  } else if (mode === "parallel") {
    v1 = terminalV;
    v2 = terminalV;
  } else {
    v1 = terminalV;
    v2 = 0;
  }

  return {
    req,
    total,
    current,
    terminalV,
    v1,
    v2,
    power: current * current * req,
  };
}
