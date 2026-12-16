import { describe, expect, it } from "vitest";
import { buildClassGroup, buildSubjectGroup, chapterCopy, parseClassId, parseSubjectId, subjectPath } from "./catalog";
import type { LessonMeta } from "./content";

function lesson(overrides: Partial<LessonMeta>): LessonMeta {
  return {
    id: "cbse-12-physics-electrostatics-01",
    board: "cbse",
    class: 12,
    subject: "physics",
    chapter: "electrostatics",
    title: "Charge and conservation",
    language: "en",
    estimatedMinutes: 8,
    screenCount: 9,
    path: "/lessons/01.json",
    ...overrides,
  };
}

const lessons: LessonMeta[] = [
  lesson({ id: "a", screenCount: 9, estimatedMinutes: 8 }),
  lesson({ id: "b", screenCount: 8, estimatedMinutes: 8 }),
  lesson({ id: "c", class: 10, chapter: "light", title: "Light", screenCount: 8, estimatedMinutes: 7 }),
];

describe("catalog", () => {
  it("groups class 12 physics lessons into the electrostatics chapter", () => {
    const group = buildClassGroup(12, lessons);
    const physics = group.subjects.find((subject) => subject.info.id === "physics");
    expect(group.label).toBe("Class 12");
    expect(physics?.lessonCount).toBe(2);
    expect(physics?.chapters).toHaveLength(1);
    expect(physics?.chapters[0]?.title).toBe("Electric Charges and Fields");
    expect(physics?.chapters[0]?.screenCount).toBe(17);
    expect(physics?.chapters[0]?.minutes).toBe(16);
  });

  it("keeps every subject visible, marking empty ones as unavailable", () => {
    const group = buildClassGroup(12, lessons);
    expect(group.subjects).toHaveLength(4);
    expect(group.subjects.filter((subject) => subject.lessonCount > 0)).toHaveLength(1);
    expect(group.subjects.find((subject) => subject.info.id === "chemistry")?.lessonCount).toBe(0);
  });

  it("scopes chapters to the requested class", () => {
    const class10 = buildClassGroup(10, lessons);
    const physics = class10.subjects.find((subject) => subject.info.id === "physics");
    expect(physics?.chapters.map((chapter) => chapter.id)).toEqual(["light"]);
    expect(physics?.chapters[0]?.title).toBe("Light");
  });

  it("falls back to a humanised chapter title", () => {
    expect(chapterCopy("physics", "moving-charges").title).toBe("Moving charges");
    expect(chapterCopy("physics", "current-electricity").title).toBe("Current Electricity");
    expect(buildSubjectGroup("physics", []).chapters).toHaveLength(0);
  });

  it("orders chapters by the curriculum, not alphabetically", () => {
    const ordered = buildSubjectGroup("physics", [
      lesson({ id: "c", chapter: "current-electricity", title: "Current electricity" }),
      lesson({ id: "a", chapter: "electrostatics" }),
      lesson({ id: "b", chapter: "electrostatic-potential", title: "Potential" }),
    ]);
    expect(ordered.chapters.map((chapter) => chapter.id)).toEqual([
      "electrostatics",
      "electrostatic-potential",
      "current-electricity",
    ]);
  });

  it("parses only supported classes and subjects", () => {
    expect(parseClassId("12")).toBe(12);
    expect(parseClassId("10")).toBe(10);
    expect(parseClassId("11")).toBeNull();
    expect(parseClassId(undefined)).toBeNull();
    expect(parseSubjectId("maths")).toBe("maths");
    expect(parseSubjectId("history")).toBeNull();
    expect(subjectPath(12, "physics")).toBe("/class/12/physics");
  });
});
