import { describe, expect, it } from "vitest";
import { buildSolutionPlan, solutionNarration, splitSolutionText } from "./solution";

describe("splitSolutionText", () => {
  it("keeps decimals intact and splits on sentence ends", () => {
    expect(splitSolutionText("V0 = 1.414 × 100 = 141 V. The peak is √2 times RMS.")).toEqual([
      "V0 = 1.414 × 100 = 141 V.",
      "The peak is √2 times RMS.",
    ]);
  });

  it("collapses whitespace and handles empty input", () => {
    expect(splitSolutionText("  First step.\n\nSecond   step.  ")).toEqual(["First step.", "Second step."]);
    expect(splitSolutionText(undefined)).toEqual([]);
    expect(splitSolutionText("   ")).toEqual([]);
  });
});

describe("buildSolutionPlan", () => {
  it("puts explicit steps before the explanation steps", () => {
    const plan = buildSolutionPlan({
      answer: "2 A",
      explanation: "Use I = V/R. Then substitute 12/6 = 2 A.",
      steps: ["Find total resistance."],
    });
    expect(plan.answer).toBe("2 A");
    expect(plan.steps).toEqual(["Find total resistance.", "Use I = V/R.", "Then substitute 12/6 = 2 A."]);
  });
});

describe("solutionNarration", () => {
  const plan = buildSolutionPlan({ answer: "141 V", explanation: "Multiply by √2." });

  it("speaks English when English is selected", () => {
    expect(solutionNarration(plan, "en")).toContain("Correct!");
    expect(solutionNarration(plan, "en")).toContain("The answer is 141 V.");
  });

  it("speaks Hinglish when Hinglish is selected", () => {
    expect(solutionNarration(plan, "hinglish")).toContain("Sahi jawab!");
    expect(solutionNarration(plan, "hinglish")).toContain("Correct answer hai 141 V.");
  });
});
