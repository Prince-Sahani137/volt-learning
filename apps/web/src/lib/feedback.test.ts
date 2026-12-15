import { describe, expect, it } from "vitest";
import {
  FEEDBACK_NOTE_MAX,
  countForLesson,
  entriesForLesson,
  feedbackKey,
  isFeedbackReason,
  normalizeFeedbackNote,
  reasonLabel,
  type FeedbackEntry,
} from "./feedback";

function entry(overrides: Partial<FeedbackEntry> = {}): FeedbackEntry {
  return {
    lessonId: "lesson-a",
    screenId: "screen-1",
    screenType: "predict",
    screenTitle: "Question one",
    reason: "explanation",
    note: "",
    createdAt: "2026-12-15T10:00:00.000Z",
    ...overrides,
  };
}

describe("feedbackKey", () => {
  it("separates lessons with the same screen id", () => {
    expect(feedbackKey("lesson-a", "screen-1")).not.toBe(feedbackKey("lesson-b", "screen-1"));
  });
});

describe("normalizeFeedbackNote", () => {
  it("trims and collapses whitespace", () => {
    expect(normalizeFeedbackNote("  the   sign\nflips too fast  ")).toBe("the sign flips too fast");
  });

  it("caps notes at the stored maximum", () => {
    const long = "x".repeat(FEEDBACK_NOTE_MAX + 40);
    expect(normalizeFeedbackNote(long)).toHaveLength(FEEDBACK_NOTE_MAX);
  });
});

describe("reasons", () => {
  it("labels known reasons and falls back for unknown ones", () => {
    expect(reasonLabel("widget")).toBe("Widget or interaction");
    expect(reasonLabel("mystery")).toBe("Something else");
  });

  it("accepts only known reason ids", () => {
    expect(isFeedbackReason("checking")).toBe(true);
    expect(isFeedbackReason("nope")).toBe(false);
    expect(isFeedbackReason(7)).toBe(false);
  });
});

describe("entriesForLesson", () => {
  const entries = {
    "lesson-a::screen-1": entry({ createdAt: "2026-12-15T10:00:00.000Z" }),
    "lesson-a::screen-2": entry({ screenId: "screen-2", createdAt: "2026-12-15T12:00:00.000Z" }),
    "lesson-b::screen-1": entry({ lessonId: "lesson-b" }),
  };

  it("keeps only that lesson's entries, newest first", () => {
    expect(entriesForLesson(entries, "lesson-a").map((item) => item.screenId)).toEqual(["screen-2", "screen-1"]);
  });

  it("counts entries per lesson", () => {
    expect(countForLesson(entries, "lesson-a")).toBe(2);
    expect(countForLesson(entries, "lesson-b")).toBe(1);
    expect(countForLesson(entries, "lesson-c")).toBe(0);
  });
});
