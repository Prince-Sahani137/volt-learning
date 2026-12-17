import type { NarrationLanguage } from "./store";

export interface SolutionInput {
  /** The correct answer in words, e.g. "141 V" or the correct option text. */
  answer?: string;
  /** Short worked explanation shown as the final animated steps. */
  explanation?: string;
  /** Explicit steps (used by order screens for the correct sequence). */
  steps?: string[];
}

export interface SolutionPlan {
  answer?: string;
  steps: string[];
}

/** Splits an explanation into sentence-sized animated steps without touching decimals. */
export function splitSolutionText(text?: string): string[] {
  if (!text) return [];
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  return clean
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function buildSolutionPlan(input: SolutionInput): SolutionPlan {
  const explicit = (input.steps ?? []).map((step) => step.trim()).filter(Boolean);
  const derived = splitSolutionText(input.explanation);
  return {
    answer: input.answer?.trim() || undefined,
    steps: [...explicit, ...derived],
  };
}

/** Spoken narration that matches the selected narration language. */
export function solutionNarration(plan: SolutionPlan, language: NarrationLanguage): string {
  const answer = plan.answer ? (language === "hinglish" ? `Correct answer hai ${plan.answer}.` : `The answer is ${plan.answer}.`) : "";
  const intro =
    language === "hinglish"
      ? plan.steps.length > 0
        ? "Sahi jawab! Ab solution ke steps dekho."
        : "Sahi jawab!"
      : plan.steps.length > 0
        ? "Correct! Here is how it is solved."
        : "Correct!";
  return [intro, answer, plan.steps.join(" ")].filter(Boolean).join(" ");
}
