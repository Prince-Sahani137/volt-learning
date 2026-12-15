import type { ScreenType } from "@volt/schema";

export const FEEDBACK_NOTE_MAX = 240;

export const FEEDBACK_REASONS = [
  { id: "explanation", emoji: "📖", label: "Explanation" },
  { id: "question", emoji: "❓", label: "Question wording" },
  { id: "widget", emoji: "🎛️", label: "Widget or interaction" },
  { id: "checking", emoji: "✅", label: "Answer checking" },
  { id: "other", emoji: "💬", label: "Something else" },
] as const;

export type FeedbackReason = (typeof FEEDBACK_REASONS)[number]["id"];

export interface FeedbackEntry {
  lessonId: string;
  screenId: string;
  screenType: ScreenType;
  screenTitle: string;
  reason: FeedbackReason;
  note: string;
  createdAt: string;
}

/** Stable key so one screen keeps at most one report per device. */
export function feedbackKey(lessonId: string, screenId: string): string {
  return `${lessonId}::${screenId}`;
}

export function reasonById(id: string): (typeof FEEDBACK_REASONS)[number] | undefined {
  return FEEDBACK_REASONS.find((reason) => reason.id === id);
}

export function reasonLabel(id: string): string {
  return reasonById(id)?.label ?? "Something else";
}

export function isFeedbackReason(value: unknown): value is FeedbackReason {
  return typeof value === "string" && FEEDBACK_REASONS.some((reason) => reason.id === value);
}

export function normalizeFeedbackNote(note: string): string {
  return note.replace(/\s+/g, " ").trim().slice(0, FEEDBACK_NOTE_MAX);
}

/** Entries for one lesson, newest first. */
export function entriesForLesson(entries: Record<string, FeedbackEntry>, lessonId: string): FeedbackEntry[] {
  return Object.values(entries)
    .filter((entry) => entry.lessonId === lessonId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function countForLesson(entries: Record<string, FeedbackEntry>, lessonId: string): number {
  return Object.values(entries).filter((entry) => entry.lessonId === lessonId).length;
}
