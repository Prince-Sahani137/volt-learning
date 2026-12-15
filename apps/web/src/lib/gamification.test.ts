import { describe, expect, it } from "vitest";
import {
  BADGES,
  LEVELS,
  addDaysToKey,
  computeStreak,
  evaluateBadges,
  getLevelInfo,
  screenXp,
  type ProgressData,
  type ScreenOutcome,
} from "./gamification";

describe("screenXp", () => {
  it("gives a 50% first-try bonus rounded to whole XP", () => {
    expect(screenXp("explain", true)).toBe(8);
    expect(screenXp("explore", true)).toBe(15);
    expect(screenXp("predict", true)).toBe(15);
    expect(screenXp("order", true)).toBe(15);
    expect(screenXp("numeric", true)).toBe(23);
    expect(screenXp("exam", true)).toBe(30);
    expect(screenXp("numeric", false)).toBe(15);
    expect(screenXp("exam", false)).toBe(20);
  });
});

describe("levels", () => {
  it("starts at Curious and advances at thresholds", () => {
    expect(getLevelInfo(0).name).toEqual(LEVELS[0]?.name);
    expect(getLevelInfo(59).name).toBe("Curious");
    expect(getLevelInfo(60).name).toBe("Chai Thinker");
    expect(getLevelInfo(142).name).toBe("Jugaad Engineer");
    expect(getLevelInfo(1200).index).toBe(LEVELS.length - 1);
    expect(getLevelInfo(5000).progress).toBe(1);
    expect(getLevelInfo(5000).nextXp).toBeNull();
  });

  it("reports progress within the current level", () => {
    const info = getLevelInfo(100);
    expect(info.name).toBe("Chai Thinker");
    expect(info.xpIntoLevel).toBe(40);
    expect(info.xpForNext).toBe(80);
    expect(info.progress).toBeCloseTo(0.5);
  });
});

describe("dates and streaks (IST)", () => {
  it("adds days across month and year boundaries", () => {
    expect(addDaysToKey("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysToKey("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDaysToKey("2024-03-01", -1)).toBe("2024-02-29");
  });

  it("counts today and consecutive prior days", () => {
    const today = "2026-12-15";
    expect(computeStreak({}, today)).toBe(0);
    expect(computeStreak({ [today]: 1 }, today)).toBe(1);
    expect(computeStreak({ [today]: 2, "2026-12-14": 1, "2026-12-13": 3 }, today)).toBe(3);
  });

  it("keeps the streak alive if today has not been studied yet", () => {
    const today = "2026-12-15";
    expect(computeStreak({ "2026-12-14": 1, "2026-12-13": 1 }, today)).toBe(2);
  });

  it("bridges a single missed day using the weekly freeze", () => {
    const today = "2026-12-15";
    // Missed 13 Dec, studied 15, 14, 12, 11.
    expect(computeStreak({ "2026-12-15": 1, "2026-12-14": 1, "2026-12-12": 1, "2026-12-11": 1 }, today)).toBe(4);
  });

  it("breaks once a second day is missed within the same week", () => {
    const today = "2026-12-15";
    // Missed 13 Dec and 12 Dec.
    expect(computeStreak({ "2026-12-15": 1, "2026-12-14": 1, "2026-12-11": 1, "2026-12-10": 1 }, today)).toBe(2);
  });

  it("refuses a second freeze within seven days of the first", () => {
    const today = "2026-12-15";
    const activity: Record<string, number> = {
      "2026-12-15": 1,
      "2026-12-14": 1,
      // 13 Dec missed -> weekly freeze used
      "2026-12-12": 1,
      // 11 Dec missed only two days after the previous freeze -> streak breaks
      "2026-12-10": 1,
    };
    expect(computeStreak(activity, today)).toBe(3);
  });

  it("allows another freeze once seven days have passed", () => {
    const today = "2026-12-15";
    const activity: Record<string, number> = {
      "2026-12-15": 1,
      "2026-12-14": 1,
      // 13 Dec missed -> weekly freeze used
      "2026-12-12": 1,
      "2026-12-11": 1,
      "2026-12-10": 1,
      "2026-12-09": 1,
      "2026-12-08": 1,
      "2026-12-07": 1,
      "2026-12-06": 1,
      // 5 Dec missed -> second freeze allowed (8 days later)
      "2026-12-04": 1,
      "2026-12-03": 1,
      // 2 Dec missed -> third freeze not allowed yet
    };
    expect(computeStreak(activity, today)).toBe(11);
  });
});

describe("badges", () => {
  it("ships 15 unique badges", () => {
    expect(BADGES.length).toBe(15);
    expect(new Set(BADGES.map((badge) => badge.id)).size).toBe(15);
  });

  it("awards the flux and Gauss badges only when those lessons are finished", () => {
    const outcome: ScreenOutcome = {
      type: "explain",
      attempts: 1,
      hintsUsed: 0,
      firstTry: true,
      xp: 8,
      completedAt: "2026-12-15T10:00:00.000Z",
    };
    const lesson = (id: string) => ({
      lessonId: id,
      screens: { a: outcome },
      completedAt: "2026-12-15T10:00:00.000Z",
      bonusAwarded: true,
    });
    const context = { firstTry: true, hintsUsed: 0, screenType: "explain" as const, hourIST: 12 };

    const withoutGauss = evaluateBadges(
      {
        lessons: {
          flux: lesson("cbse-12-physics-electrostatics-04-field-lines-and-flux"),
          gauss1: lesson("cbse-12-physics-electrostatics-05-gauss-law-1"),
        },
        activity: {},
        badges: {},
        totalXp: 100,
      },
      context,
    );
    expect(withoutGauss).toContain("flux-finder");
    expect(withoutGauss).not.toContain("gauss-guru");

    const withGauss = evaluateBadges(
      {
        lessons: {
          gauss1: lesson("cbse-12-physics-electrostatics-05-gauss-law-1"),
          gauss2: lesson("cbse-12-physics-electrostatics-06-gauss-law-2"),
        },
        activity: {},
        badges: {},
        totalXp: 100,
      },
      context,
    );
    expect(withGauss).toContain("gauss-guru");
  });

  it("progress shape accepts recorded outcomes", () => {
    const outcome: ScreenOutcome = {
      type: "numeric",
      attempts: 1,
      hintsUsed: 0,
      firstTry: true,
      xp: 23,
      completedAt: "2026-12-15T10:00:00.000Z",
    };
    const data: ProgressData = {
      lessons: {
        demo: { lessonId: "demo", screens: { a: outcome }, bonusAwarded: false },
      },
      activity: { "2026-12-15": 1 },
      badges: {},
      totalXp: 23,
    };
    expect(Object.keys(data.lessons.demo?.screens ?? {})).toEqual(["a"]);
  });
});
