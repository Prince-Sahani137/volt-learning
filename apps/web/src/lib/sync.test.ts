import { describe, expect, it } from "vitest";
import {
  generateSyncKey,
  isValidSyncKey,
  maskSyncKey,
  parseSnapshot,
  snapshotStats,
  type VoltSnapshot,
} from "./sync";

function makeSnapshot(overrides: Partial<VoltSnapshot> = {}): VoltSnapshot {
  return {
    app: "volt",
    version: 1,
    exportedAt: "2026-12-15T10:00:00.000Z",
    progress: {
      lessons: {
        "lesson-a": {
          lessonId: "lesson-a",
          screens: {
            "screen-1": {
              type: "predict",
              attempts: 1,
              hintsUsed: 0,
              firstTry: true,
              xp: 15,
              completedAt: "2026-12-15T10:00:00.000Z",
            },
          },
          completedAt: "2026-12-15T10:05:00.000Z",
          bonusAwarded: true,
        },
      },
      activity: { "2026-12-15": 1 },
      badges: { "first-spark": "2026-12-15T10:00:00.000Z" },
      totalXp: 40,
    },
    feedback: {
      "lesson-a::screen-1": {
        lessonId: "lesson-a",
        screenId: "screen-1",
        screenType: "predict",
        screenTitle: "Question one",
        reason: "widget",
        note: "  slider   jumps ",
        createdAt: "2026-12-15T10:01:00.000Z",
      },
    },
    ...overrides,
  };
}

describe("sync keys", () => {
  it("generates unique 43-character base64url keys", () => {
    const a = generateSyncKey();
    const b = generateSyncKey();
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(isValidSyncKey(a)).toBe(true);
    expect(a).not.toBe(b);
  });

  it("rejects keys of the wrong length or alphabet", () => {
    expect(isValidSyncKey("")).toBe(false);
    expect(isValidSyncKey("A".repeat(42))).toBe(false);
    expect(isValidSyncKey(`${"A".repeat(42)}+`)).toBe(false);
  });

  it("masks keys for display", () => {
    const key = "abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG";
    expect(maskSyncKey(key)).toBe("abcdef…DEFG");
    expect(maskSyncKey("short")).toBe("••••••");
  });
});

describe("parseSnapshot", () => {
  it("accepts a valid snapshot", () => {
    const snapshot = parseSnapshot(makeSnapshot());
    expect(snapshot.progress.totalXp).toBe(40);
    expect(snapshot.feedback["lesson-a::screen-1"]?.reason).toBe("widget");
  });

  it("normalizes notes and fills safe defaults", () => {
    const snapshot = parseSnapshot(makeSnapshot());
    expect(snapshot.feedback["lesson-a::screen-1"]?.note).toBe("slider jumps");

    const raw = makeSnapshot();
    raw.feedback["lesson-a::screen-1"] = {
      ...raw.feedback["lesson-a::screen-1"]!,
      screenTitle: "",
    };
    expect(parseSnapshot(raw).feedback["lesson-a::screen-1"]?.screenTitle).toBe("Lesson screen");
  });

  it("rejects files from other apps or versions", () => {
    expect(() => parseSnapshot(null)).toThrow(/isn't a Volt backup/);
    expect(() => parseSnapshot({ app: "other", version: 1 })).toThrow(/different version/);
    expect(() => parseSnapshot({ app: "volt", version: 99 })).toThrow(/different version/);
  });

  it("drops unknown screen types, widgets and reasons", () => {
    const raw = makeSnapshot();
    raw.progress.lessons["lesson-a"]!.screens["bad-screen"] = {
      type: "mystery" as never,
      attempts: 1,
      hintsUsed: 0,
      firstTry: false,
      xp: 999,
      completedAt: "2026-12-15T10:00:00.000Z",
    };
    raw.progress.lessons["lesson-a"]!.screens["screen-1"]!.kind = "hologram" as never;
    raw.feedback["lesson-a::screen-2"] = {
      ...raw.feedback["lesson-a::screen-1"]!,
      screenId: "screen-2",
      reason: "nope" as never,
    };

    const snapshot = parseSnapshot(raw);
    expect(snapshot.progress.lessons["lesson-a"]!.screens["bad-screen"]).toBeUndefined();
    expect(snapshot.progress.lessons["lesson-a"]!.screens["screen-1"]!.kind).toBeUndefined();
    expect(snapshot.feedback["lesson-a::screen-2"]).toBeUndefined();
  });

  it("sanitizes impossible numbers instead of trusting them", () => {
    const raw = makeSnapshot();
    raw.progress.totalXp = -50;
    raw.progress.activity = { "2026-12-15": -3, nope: 4 };
    raw.progress.lessons["lesson-a"]!.screens["screen-1"]!.xp = Number.NaN;

    const snapshot = parseSnapshot(raw);
    expect(snapshot.progress.totalXp).toBe(0);
    expect(snapshot.progress.activity).toEqual({});
    expect(snapshot.progress.lessons["lesson-a"]!.screens["screen-1"]!.xp).toBe(0);
  });
});

describe("snapshotStats", () => {
  it("counts XP, screens, completed lessons, badges and flags", () => {
    expect(snapshotStats(makeSnapshot())).toEqual({
      xp: 40,
      screens: 1,
      lessonsCompleted: 1,
      badges: 1,
      feedback: 1,
    });
  });
});
