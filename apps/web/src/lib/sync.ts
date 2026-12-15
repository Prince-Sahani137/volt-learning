import type { ScreenType, WidgetKind } from "@volt/schema";
import { isFeedbackReason, normalizeFeedbackNote, type FeedbackEntry } from "./feedback";
import type { LessonProgress, ProgressData, ScreenOutcome } from "./gamification";
import { useFeedbackStore, useProgressStore } from "./store";

export const SYNC_VERSION = 1;
export const SYNC_KEY_BYTES = 32;
const SYNC_KEY_PATTERN = /^[A-Za-z0-9_-]{43}$/;

const SCREEN_TYPES: readonly ScreenType[] = ["explain", "explore", "predict", "order", "numeric", "exam"];
const WIDGET_KINDS: readonly WidgetKind[] = [
  "coulombGraph",
  "chargeSandbox",
  "vectorAdder",
  "fluxCanvas",
  "gaussSheet",
];

const SYNC_URL = (import.meta.env.VITE_SYNC_URL as string | undefined)?.trim().replace(/\/+$/, "") ?? "";

export interface VoltSnapshot {
  app: "volt";
  version: typeof SYNC_VERSION;
  exportedAt: string;
  progress: ProgressData;
  feedback: Record<string, FeedbackEntry>;
}

export interface SnapshotStats {
  xp: number;
  screens: number;
  lessonsCompleted: number;
  badges: number;
  feedback: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function stringOr(value: unknown, fallback: string): string {
  return typeof value === "string" && value.length > 0 ? value : fallback;
}

export function isSyncConfigured(): boolean {
  return SYNC_URL.length > 0;
}

export function syncEndpoint(): string {
  return SYNC_URL;
}

export function isValidSyncKey(key: string): boolean {
  return SYNC_KEY_PATTERN.test(key);
}

/** 32 random bytes, base64url without padding (43 characters). */
export function generateSyncKey(): string {
  const bytes = new Uint8Array(SYNC_KEY_BYTES);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function maskSyncKey(key: string): string {
  if (key.length <= 12) return "••••••";
  return `${key.slice(0, 6)}…${key.slice(-4)}`;
}

export function buildSnapshot(): VoltSnapshot {
  const progress = useProgressStore.getState();
  return {
    app: "volt",
    version: SYNC_VERSION,
    exportedAt: new Date().toISOString(),
    progress: {
      lessons: progress.lessons,
      activity: progress.activity,
      badges: progress.badges,
      totalXp: progress.totalXp,
    },
    feedback: useFeedbackStore.getState().entries,
  };
}

export function snapshotStats(snapshot: VoltSnapshot): SnapshotStats {
  const lessons = Object.values(snapshot.progress.lessons);
  return {
    xp: snapshot.progress.totalXp,
    screens: lessons.reduce((total, lesson) => total + Object.keys(lesson.screens).length, 0),
    lessonsCompleted: lessons.filter((lesson) => Boolean(lesson.completedAt)).length,
    badges: Object.keys(snapshot.progress.badges).length,
    feedback: Object.keys(snapshot.feedback).length,
  };
}

function sanitizeScreen(value: unknown): ScreenOutcome | null {
  if (!isRecord(value)) return null;
  if (typeof value.type !== "string" || !SCREEN_TYPES.includes(value.type as ScreenType)) return null;
  const kind = typeof value.kind === "string" && WIDGET_KINDS.includes(value.kind as WidgetKind) ? (value.kind as WidgetKind) : undefined;
  return {
    type: value.type as ScreenType,
    ...(kind ? { kind } : {}),
    attempts: Math.max(0, Math.round(numberOr(value.attempts, 1))),
    hintsUsed: Math.max(0, Math.round(numberOr(value.hintsUsed, 0))),
    firstTry: value.firstTry === true,
    xp: Math.max(0, numberOr(value.xp, 0)),
    completedAt: stringOr(value.completedAt, new Date(0).toISOString()),
  };
}

function sanitizeProgress(value: unknown): ProgressData {
  if (!isRecord(value)) throw new Error("This backup has no progress data.");

  const lessons: Record<string, LessonProgress> = {};
  if (isRecord(value.lessons)) {
    for (const [lessonId, rawLesson] of Object.entries(value.lessons)) {
      if (!isRecord(rawLesson)) continue;
      const screens: Record<string, ScreenOutcome> = {};
      if (isRecord(rawLesson.screens)) {
        for (const [screenId, rawScreen] of Object.entries(rawLesson.screens)) {
          const screen = sanitizeScreen(rawScreen);
          if (screen) screens[screenId] = screen;
        }
      }
      lessons[lessonId] = {
        lessonId,
        screens,
        bonusAwarded: rawLesson.bonusAwarded === true,
        ...(typeof rawLesson.completedAt === "string" ? { completedAt: rawLesson.completedAt } : {}),
      };
    }
  }

  const activity: Record<string, number> = {};
  if (isRecord(value.activity)) {
    for (const [date, count] of Object.entries(value.activity)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(date) && typeof count === "number" && Number.isFinite(count) && count >= 0) {
        activity[date] = Math.round(count);
      }
    }
  }

  const badges: Record<string, string> = {};
  if (isRecord(value.badges)) {
    for (const [id, earnedAt] of Object.entries(value.badges)) {
      if (typeof earnedAt === "string") badges[id] = earnedAt;
    }
  }

  return {
    lessons,
    activity,
    badges,
    totalXp: Math.max(0, numberOr(value.totalXp, 0)),
  };
}

function sanitizeFeedback(value: unknown): Record<string, FeedbackEntry> {
  const entries: Record<string, FeedbackEntry> = {};
  if (!isRecord(value)) return entries;

  for (const rawEntry of Object.values(value)) {
    if (!isRecord(rawEntry)) continue;
    if (typeof rawEntry.lessonId !== "string" || typeof rawEntry.screenId !== "string") continue;
    if (typeof rawEntry.screenType !== "string" || !SCREEN_TYPES.includes(rawEntry.screenType as ScreenType)) continue;
    if (!isFeedbackReason(rawEntry.reason) || typeof rawEntry.note !== "string") continue;
    const createdAt = stringOr(rawEntry.createdAt, new Date(0).toISOString());
    entries[`${rawEntry.lessonId}::${rawEntry.screenId}`] = {
      lessonId: rawEntry.lessonId,
      screenId: rawEntry.screenId,
      screenType: rawEntry.screenType as ScreenType,
      screenTitle: stringOr(rawEntry.screenTitle, "Lesson screen"),
      reason: rawEntry.reason,
      note: normalizeFeedbackNote(rawEntry.note),
      createdAt,
    };
  }
  return entries;
}

/** Validate a parsed backup or cloud payload. Throws a friendly Error on bad input. */
export function parseSnapshot(input: unknown): VoltSnapshot {
  if (!isRecord(input)) throw new Error("That file isn't a Volt backup.");
  if (input.app !== "volt" || input.version !== SYNC_VERSION) {
    throw new Error("This backup was made by a different version of Volt.");
  }
  const progress = sanitizeProgress(input.progress);
  const feedback = sanitizeFeedback(input.feedback);
  return {
    app: "volt",
    version: SYNC_VERSION,
    exportedAt: stringOr(input.exportedAt, new Date().toISOString()),
    progress,
    feedback,
  };
}

export function applySnapshot(snapshot: VoltSnapshot): void {
  useProgressStore.setState({
    lessons: snapshot.progress.lessons,
    activity: snapshot.progress.activity,
    badges: snapshot.progress.badges,
    totalXp: snapshot.progress.totalXp,
  });
  useFeedbackStore.setState({ entries: snapshot.feedback });
}

export function downloadSnapshot(): void {
  const snapshot = buildSnapshot();
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `volt-backup-${snapshot.exportedAt.slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function readSnapshotFile(file: File): Promise<VoltSnapshot> {
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }
  return parseSnapshot(parsed);
}

function authHeaders(key: string, withBody = false): HeadersInit {
  return {
    authorization: `Bearer ${key}`,
    ...(withBody ? { "content-type": "application/json" } : {}),
  };
}

async function syncRequest(key: string, init: RequestInit): Promise<Response> {
  if (!isSyncConfigured()) {
    throw new Error("Sync isn't configured in this build. Export works without it.");
  }
  try {
    return await fetch(`${SYNC_URL}/v1/sync`, { ...init, headers: authHeaders(key, init.body !== undefined) });
  } catch {
    throw new Error("Couldn't reach the sync server. Check your connection.");
  }
}

async function syncError(response: Response): Promise<Error> {
  if (response.status === 401) return new Error("That sync key wasn't accepted. Check the key and try again.");
  if (response.status === 413) return new Error("This device's data is too large for the sync server.");
  if (response.status === 400) return new Error("The sync server rejected this backup.");
  return new Error(`Sync failed (HTTP ${response.status}).`);
}

export async function pushSnapshot(key: string, snapshot: VoltSnapshot): Promise<string> {
  const response = await syncRequest(key, { method: "PUT", body: JSON.stringify(snapshot) });
  if (!response.ok) throw await syncError(response);
  const data = (await response.json()) as { updatedAt?: unknown };
  if (typeof data.updatedAt !== "string") throw new Error("The sync server sent an unexpected reply.");
  return data.updatedAt;
}

export async function pullSnapshot(key: string): Promise<{ updatedAt: string; snapshot: VoltSnapshot } | null> {
  const response = await syncRequest(key, { method: "GET" });
  if (response.status === 404) return null;
  if (!response.ok) throw await syncError(response);
  const data = (await response.json()) as { updatedAt?: unknown; snapshot?: unknown };
  if (typeof data.updatedAt !== "string") throw new Error("The sync server sent an unexpected reply.");
  return { updatedAt: data.updatedAt, snapshot: parseSnapshot(data.snapshot) };
}

export async function deleteCloudSnapshot(key: string): Promise<void> {
  const response = await syncRequest(key, { method: "DELETE" });
  if (!response.ok) throw await syncError(response);
}
