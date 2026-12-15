const SUPERSCRIPTS: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁻": "-",
  "⁺": "+",
};

/**
 * Accepts friendly student input: plain numbers, scientific notation (`2.7e6`),
 * and textbook forms like `2.7 × 10^6`, `2.7 x 10-6`, `2.7×10⁻¹⁷`.
 * Returns null when the text cannot be read as a number.
 */
export function parseNumericInput(raw: string): number | null {
  let text = raw
    .trim()
    .replace(/\s+/g, "")
    .replace(/[−–—]/g, "-")
    .replace(/,/g, "");

  text = text.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, (match) =>
    match
      .split("")
      .map((char) => SUPERSCRIPTS[char] ?? char)
      .join(""),
  );

  if (/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) {
    const value = Number(text);
    return Number.isFinite(value) ? value : null;
  }

  const match = text.match(/^([+-]?(?:\d+\.?\d*|\.\d+))(?:[×x*]10\^?([+-]?\d+))$/i);
  if (!match) return null;
  const mantissa = Number(match[1]);
  const exponent = Number(match[2]);
  if (!Number.isFinite(mantissa) || !Number.isFinite(exponent)) return null;
  const value = mantissa * 10 ** exponent;
  return Number.isFinite(value) ? value : null;
}

export function isCloseToSlip(submitted: number, slipValue: number): boolean {
  const tolerance = Math.max(Math.abs(slipValue) * 0.01, 1e-6);
  return Math.abs(submitted - slipValue) <= tolerance;
}

export function formatNumber(value: number): string {
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 1e5 || abs < 1e-3) {
    return value.toExponential(2).replace("e+", " × 10^").replace("e-", " × 10^−");
  }
  return Number(value.toFixed(3)).toString();
}
