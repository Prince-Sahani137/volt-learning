import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ChapterIntroSchema, LessonSchema, withinTolerance } from "../src/index";

const repoRoot = resolve(import.meta.dirname, "../../..");
const contentDir = join(repoRoot, "content");

function explain(id: string) {
  return { id, type: "explain", body: "A short explanation." };
}

function baseLesson(): any {
  return {
    schemaVersion: 1,
    id: "test-lesson",
    board: "cbse",
    class: 12,
    subject: "physics",
    chapter: "electrostatics",
    title: "Test lesson",
    language: "en",
    estimatedMinutes: 5,
    screens: [
      explain("s1"),
      explain("s2"),
      explain("s3"),
      explain("s4"),
      explain("s5"),
      explain("s6"),
      explain("s7"),
      {
        id: "exam",
        type: "exam",
        meta: { source: "pyq-inspired", note: "Adapted practice question." },
        question: {
          kind: "numeric",
          prompt: "What is 2 + 2?",
          answer: 4,
          tolerance: { mode: "absolute", value: 0.01 },
        },
      },
    ],
    sources: [{ label: "NCERT Class 12 Physics", url: "https://ncert.nic.in/textbook/pdf/leph101.pdf" }],
    review: { status: "draft", reviewers: [] },
  };
}

function withScreen(screen: Record<string, unknown>, index = 0) {
  const lesson = baseLesson();
  lesson.screens[index] = screen;
  return lesson;
}

function predictScreen(overrides: Record<string, unknown> = {}) {
  return {
    id: "predict-1",
    type: "predict",
    prompt: "Pick the correct statement.",
    options: [
      { id: "opt-a", text: "Option A", correct: true, explanation: "A is right." },
      { id: "opt-b", text: "Option B", correct: false, explanation: "B is wrong because of physics." },
    ],
    ...overrides,
  };
}

describe("base lesson", () => {
  it("accepts a minimal valid lesson", () => {
    expect(LessonSchema.safeParse(baseLesson()).success).toBe(true);
  });

  it("enforces 8 to 12 screens", () => {
    const short = baseLesson();
    short.screens = short.screens.slice(0, 7);
    expect(LessonSchema.safeParse(short).success).toBe(false);

    const long = baseLesson();
    while (long.screens.length < 13) {
      long.screens.splice(long.screens.length - 1, 0, explain(`extra-${long.screens.length}`));
    }
    expect(LessonSchema.safeParse(long).success).toBe(false);
  });

  it("rejects duplicate screen ids", () => {
    const lesson = baseLesson();
    lesson.screens[1].id = "s1";
    expect(LessonSchema.safeParse(lesson).success).toBe(false);
  });

  it("requires the last screen to be an exam screen", () => {
    const lesson = baseLesson();
    lesson.screens[7] = explain("not-exam");
    expect(LessonSchema.safeParse(lesson).success).toBe(false);
  });

  it("rejects unknown keys", () => {
    const lesson = baseLesson();
    lesson.extra = true;
    expect(LessonSchema.safeParse(lesson).success).toBe(false);
  });
});

describe("explain screens", () => {
  it("accepts multi-paragraph teaching with key points and a worked example", () => {
    const screen = {
      id: "teach",
      type: "explain",
      title: "Building the idea",
      body: "First paragraph.\n\nSecond paragraph.",
      keyPoints: ["Point one.", "Point two."],
      workedExample: {
        problem: "Find the current when V = 6 V and R = 12 Ω.",
        steps: ["Use I = V/R.", "Substitute: I = 6/12 = 0.50 A."],
        answer: "0.50 A",
      },
    };
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(true);
  });

  it("limits body length and key point count", () => {
    expect(LessonSchema.safeParse(withScreen({ id: "long-body", type: "explain", body: "x".repeat(2401) })).success).toBe(false);
    expect(
      LessonSchema.safeParse(
        withScreen({ id: "too-many-points", type: "explain", body: "Body.", keyPoints: ["a", "b", "c", "d", "e", "f"] }),
      ).success,
    ).toBe(false);
    expect(LessonSchema.safeParse(withScreen({ id: "empty-point", type: "explain", body: "Body.", keyPoints: ["  "] })).success).toBe(false);
  });

  it("requires at least one step in a worked example", () => {
    const screen = {
      id: "bad-example",
      type: "explain",
      body: "Body.",
      workedExample: { problem: "A problem.", steps: [], answer: "An answer." },
    };
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(false);
  });

  it("accepts a quick check and deep-dive notes on an explain screen", () => {
    const screen = {
      id: "interactive",
      type: "explain",
      body: "Short idea.",
      check: {
        prompt: "What happens?",
        hint: "Think about energy.",
        options: [
          { id: "opt-a", text: "Right.", correct: true, explanation: "Because it is right." },
          { id: "opt-b", text: "Wrong.", correct: false, explanation: "Because it is wrong." },
        ],
      },
      deepDive: ["A longer note.", "Another note."],
    };
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(true);
  });

  it("rejects invalid quick checks and too many deep-dive notes", () => {
    const baseCheck = {
      prompt: "Pick one.",
      options: [
        { id: "opt-a", text: "Right.", correct: true, explanation: "Yes." },
        { id: "opt-b", text: "Wrong.", correct: false, explanation: "No." },
      ],
    };
    const twoCorrect = { ...baseCheck, options: baseCheck.options.map((option) => ({ ...option, correct: true })) };
    expect(LessonSchema.safeParse(withScreen({ id: "check-1", type: "explain", body: "Body.", check: twoCorrect })).success).toBe(false);
    const duplicateIds = { ...baseCheck, options: [baseCheck.options[0], { ...baseCheck.options[1], id: "opt-a" }] };
    expect(LessonSchema.safeParse(withScreen({ id: "check-2", type: "explain", body: "Body.", check: duplicateIds })).success).toBe(false);
    const extraKey = { ...baseCheck, answer: "a" };
    expect(LessonSchema.safeParse(withScreen({ id: "check-3", type: "explain", body: "Body.", check: extraKey })).success).toBe(false);
    expect(
      LessonSchema.safeParse(
        withScreen({ id: "deep-1", type: "explain", body: "Body.", deepDive: ["1", "2", "3", "4", "5"] }),
      ).success,
    ).toBe(false);
  });

  it("accepts Hinglish narration alongside English on screens and intros", () => {
    const screen = { ...predictScreen(), say: "Tap the right answer.", sayHi: "Sahi answer pe tap karo." };
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(true);

    const intro = {
      schemaVersion: 1,
      id: "test-intro",
      board: "cbse",
      class: 12,
      subject: "physics",
      chapter: "electrostatics",
      title: "Test intro",
      tagline: "A short tagline.",
      estimatedMinutes: 5,
      narration: ["First paragraph.", "Second paragraph."],
      narrationHi: ["Pehla paragraph.", "Dusra paragraph."],
      animation: { kind: "chargeBasics" },
      concepts: [
        { id: "c1", title: "Concept 1", body: "Body 1" },
        { id: "c2", title: "Concept 2", body: "Body 2" },
        { id: "c3", title: "Concept 3", body: "Body 3" },
        { id: "c4", title: "Concept 4", body: "Body 4" },
      ],
      terms: [
        { term: "Term 1", meaning: "Meaning 1" },
        { term: "Term 2", meaning: "Meaning 2" },
        { term: "Term 3", meaning: "Meaning 3" },
        { term: "Term 4", meaning: "Meaning 4" },
      ],
      sources: [{ label: "NCERT", url: "https://ncert.nic.in/textbook/pdf/leph101.pdf" }],
      review: { status: "draft", reviewers: [] },
    };
    expect(ChapterIntroSchema.safeParse(intro).success).toBe(true);
  });
});

describe("animation schema", () => {
  it("accepts a known animation kind with an optional caption", () => {
    const screen = {
      id: "animated",
      type: "explain",
      body: "Body.",
      animation: { kind: "circuitFlow", caption: "Charges drift around the loop." },
    };
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(true);
  });

  it("rejects unknown animation kinds and unknown keys", () => {
    expect(
      LessonSchema.safeParse(
        withScreen({ id: "bad-kind", type: "explain", body: "Body.", animation: { kind: "teleport" } }),
      ).success,
    ).toBe(false);
    expect(
      LessonSchema.safeParse(
        withScreen({ id: "extra-key", type: "explain", body: "Body.", animation: { kind: "acWave", speed: 2 } }),
      ).success,
    ).toBe(false);
  });

  it("covers every animation kind with a registered component", async () => {
    const { ANIMATION_KINDS } = await import("../src/animations");
    expect(ANIMATION_KINDS.length).toBe(32);
    expect(new Set(ANIMATION_KINDS).size).toBe(ANIMATION_KINDS.length);
  });
});

describe("kid-friendly explanation fields", () => {
  it("accepts an analogy and a formula with symbols", () => {
    const screen = {
      id: "explained",
      type: "explain",
      body: "Body.",
      analogy: "Current is like water flowing through a pipe.",
      formula: {
        expression: "I = Q / t",
        plain: "Current is the amount of charge that flows past a point each second.",
        why: "More charge in the same time means a bigger current.",
        symbols: [
          { symbol: "I", meaning: "current", unit: "ampere (A)" },
          { symbol: "Q", meaning: "charge passing the point", unit: "coulomb (C)" },
          { symbol: "t", meaning: "time taken", unit: "second (s)" },
        ],
      },
    };
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(true);
  });

  it("rejects formulas without symbols or with unknown keys", () => {
    expect(
      LessonSchema.safeParse(
        withScreen({
          id: "no-symbols",
          type: "explain",
          body: "Body.",
          formula: { expression: "I = Q/t", plain: "Current is charge per second.", symbols: [] },
        }),
      ).success,
    ).toBe(false);
    expect(
      LessonSchema.safeParse(
        withScreen({ id: "empty-meaning", type: "explain", body: "Body.", formula: { expression: "V = IR", plain: "Voltage.", symbols: [{ symbol: "V", meaning: "  " }] } }),
      ).success,
    ).toBe(false);
    expect(
      LessonSchema.safeParse(
        withScreen({ id: "extra-formula-key", type: "explain", body: "Body.", formula: { expression: "V = IR", plain: "Voltage.", symbols: [{ symbol: "V", meaning: "voltage" }], mnemonic: "x" } }),
      ).success,
    ).toBe(false);
  });
});

describe("predict screens", () => {
  it("accepts exactly one correct option with explanations", () => {
    expect(LessonSchema.safeParse(withScreen(predictScreen())).success).toBe(true);
  });

  it("requires every option to have a non-empty explanation", () => {
    const screen = predictScreen();
    screen.options[1]!.explanation = "   ";
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(false);
  });

  it("requires exactly one correct option", () => {
    const zeroCorrect = predictScreen();
    zeroCorrect.options[0]!.correct = false;
    expect(LessonSchema.safeParse(withScreen(zeroCorrect)).success).toBe(false);

    const twoCorrect = predictScreen();
    twoCorrect.options[1]!.correct = true;
    expect(LessonSchema.safeParse(withScreen(twoCorrect)).success).toBe(false);
  });

  it("rejects duplicate option ids", () => {
    const screen = predictScreen();
    screen.options[1]!.id = "opt-a";
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(false);
  });
});

describe("order screens", () => {
  const orderScreen = (overrides: Record<string, unknown> = {}) => ({
    id: "order-1",
    type: "order",
    prompt: "Put these in order.",
    items: [
      { id: "first", text: "First" },
      { id: "second", text: "Second" },
      { id: "third", text: "Third" },
    ],
    correctOrder: ["first", "second", "third"],
    ...overrides,
  });

  it("accepts a valid permutation", () => {
    expect(LessonSchema.safeParse(withScreen(orderScreen())).success).toBe(true);
  });

  it("rejects a missing, duplicate or unknown id in correctOrder", () => {
    expect(LessonSchema.safeParse(withScreen(orderScreen({ correctOrder: ["first", "second"] }))).success).toBe(false);
    expect(
      LessonSchema.safeParse(withScreen(orderScreen({ correctOrder: ["first", "first", "third"] }))).success,
    ).toBe(false);
    expect(
      LessonSchema.safeParse(withScreen(orderScreen({ correctOrder: ["first", "second", "nope"] }))).success,
    ).toBe(false);
  });

  it("rejects duplicate item ids", () => {
    const screen = orderScreen();
    screen.items[1]!.id = "first";
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(false);
  });
});

describe("numeric screens", () => {
  const numericScreen = (overrides: Record<string, unknown> = {}) => ({
    id: "numeric-1",
    type: "numeric",
    prompt: "Compute the answer.",
    answer: 10,
    tolerance: { mode: "relative", value: 0.01 },
    hints: ["Try the formula."],
    ...overrides,
  });

  it("accepts valid numeric screens", () => {
    expect(LessonSchema.safeParse(withScreen(numericScreen())).success).toBe(true);
  });

  it("rejects non-positive tolerance", () => {
    expect(
      LessonSchema.safeParse(withScreen(numericScreen({ tolerance: { mode: "absolute", value: 0 } }))).success,
    ).toBe(false);
  });

  it("rejects common slips that would actually be marked correct", () => {
    const screen = numericScreen({ commonSlips: [{ value: 10.05, explanation: "A slip." }] });
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(false);
  });

  it("accepts common slips outside tolerance", () => {
    const screen = numericScreen({ commonSlips: [{ value: 5, explanation: "You forgot to square r." }] });
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(true);
  });

  it("rejects relative tolerance when the answer is zero", () => {
    const screen = numericScreen({ answer: 0 });
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(false);
  });

  it("rejects duplicate common slip values", () => {
    const screen = numericScreen({
      commonSlips: [
        { value: 5, explanation: "First slip." },
        { value: 5, explanation: "Second slip." },
      ],
    });
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(false);
  });
});

describe("explore screens", () => {
  const exploreScreen = (overrides: Record<string, unknown> = {}) => ({
    id: "explore-1",
    type: "explore",
    prompt: "Explore the widget.",
    widget: { kind: "coulombGraph" },
    task: { description: "Reach 9 mN.", metric: "F", op: ">=", value: 0.009 },
    ...overrides,
  });

  it("accepts a task whose metric is emitted by the widget", () => {
    expect(LessonSchema.safeParse(withScreen(exploreScreen())).success).toBe(true);
  });

  it("rejects a task metric the widget does not emit", () => {
    const screen = exploreScreen({
      task: { description: "Reach 9 mN.", metric: "sameSign", op: "==", value: 1 },
    });
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(false);
  });

  it("allows explore screens without a task", () => {
    const screen: Record<string, unknown> = exploreScreen();
    delete screen.task;
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(true);
  });
});

describe("fluxCanvas and gaussSheet widgets", () => {
  const exploreWith = (widget: unknown, task: unknown) => ({
    id: "explore-new",
    type: "explore",
    prompt: "Explore.",
    widget,
    task,
  });

  it("accepts a flux task using a metric emitted by fluxCanvas", () => {
    const screen = exploreWith(
      { kind: "fluxCanvas", config: { initialE: 200, initialA: 2, initialAngle: 30 } },
      { description: "Make the flux zero.", metric: "flux", op: "<=", value: 0.01 },
    );
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(true);
  });

  it("rejects a task metric from another widget on fluxCanvas", () => {
    const screen = exploreWith(
      { kind: "fluxCanvas" },
      { description: "Enclose the charge.", metric: "enclosed", op: "==", value: 1 },
    );
    expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(false);
  });

  it("accepts a gaussSheet task using any emitted metric", () => {
    for (const metric of ["enclosed", "radius", "flux", "q"]) {
      const screen = exploreWith(
        { kind: "gaussSheet", config: { initialQ: 2, initialRadius: 1.2, initialEnclosed: false } },
        { description: "Try it.", metric, op: ">=", value: 0 },
      );
      expect(LessonSchema.safeParse(withScreen(screen)).success).toBe(true);
    }
  });

  it("rejects unknown config keys and out-of-range initial config", () => {
    expect(LessonSchema.safeParse(withScreen(exploreWith({ kind: "fluxCanvas", config: { E: 200 } }, undefined))).success).toBe(false);
    expect(
      LessonSchema.safeParse(withScreen(exploreWith({ kind: "gaussSheet", config: { initialRadius: 5 } }, undefined))).success,
    ).toBe(false);
    expect(
      LessonSchema.safeParse(withScreen(exploreWith({ kind: "fluxCanvas", config: { initialAngle: 200 } }, undefined))).success,
    ).toBe(false);
  });
});

describe("withinTolerance", () => {
  it("handles absolute tolerance", () => {
    const tolerance = { mode: "absolute" as const, value: 0.5 };
    expect(withinTolerance(10, 10.5, tolerance)).toBe(true);
    expect(withinTolerance(10, 10.51, tolerance)).toBe(false);
  });

  it("handles relative tolerance", () => {
    const tolerance = { mode: "relative" as const, value: 0.01 };
    expect(withinTolerance(200, 202, tolerance)).toBe(true);
    expect(withinTolerance(200, 203, tolerance)).toBe(false);
  });
});

describe("sample content", () => {
  function findJsonFiles(dir: string): string[] {
    const files: string[] = [];
    for (const entry of readdirSync(dir).sort()) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) files.push(...findJsonFiles(full));
      else if (entry.endsWith(".json")) files.push(full);
    }
    return files;
  }

  const allFiles = findJsonFiles(contentDir);
  const files = allFiles.filter((file) => !file.includes("/introductions/"));
  const introFiles = allFiles.filter((file) => file.includes("/introductions/"));
  const parsed = files.map((file) => {
    const result = LessonSchema.safeParse(JSON.parse(readFileSync(file, "utf8")));
    return { file, result };
  });

  it("has twenty-four Class 12 Physics lessons across ten chapters", () => {
    expect(files.length).toBe(24);
  });

  it("validates every lesson", () => {
    for (const { file, result } of parsed) {
      expect(result.success, `${file} should be valid`).toBe(true);
    }
  });

  it("has unique lesson ids", () => {
    const ids = parsed.map(({ result }) => (result.success ? result.data.id : null));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("exercises every screen type across the samples", () => {
    const types = new Set<string>();
    for (const { result } of parsed) {
      if (result.success) result.data.screens.forEach((screen) => types.add(screen.type));
    }
    expect([...types].sort()).toEqual(["exam", "explain", "explore", "numeric", "order", "predict"]);
  });

  it("exercises every widget kind across the samples", () => {
    const kinds = new Set<string>();
    for (const { result } of parsed) {
      if (!result.success) continue;
      for (const screen of result.data.screens) {
        if (screen.type === "explore") kinds.add(screen.widget.kind);
        if (screen.type === "explain" && screen.widget) kinds.add(screen.widget.kind);
      }
    }
    expect([...kinds].sort()).toEqual([
      "acScope",
      "capacitorLab",
      "chargeSandbox",
      "chargeShare",
      "circuitLab",
      "coulombGraph",
      "dipNeedle",
      "emWaveLab",
      "fluxCanvas",
      "fluxTilt",
      "forceBalance",
      "gaussSheet",
      "inductionLab",
      "interferenceLab",
      "lcrLab",
      "lensLab",
      "lenzLab",
      "magnetField",
      "magneticForce",
      "nullPoint",
      "polariserLab",
      "potentialMap",
      "spectrumLab",
      "vectorAdder",
    ]);
  });

  it("has all twenty-four lessons published with a review date", () => {
    const statuses = parsed.map(({ result }) => (result.success ? result.data.review.status : null));
    expect(statuses).toEqual(Array(24).fill("published"));
    for (const { result } of parsed) {
      if (!result.success) continue;
      expect(result.data.review.lastReviewed).toBeTruthy();
      expect(result.data.review.reviewers.length).toBeGreaterThan(0);
    }
  });

  it("has a published chapter introduction for each of the ten chapters", () => {
    expect(introFiles.length).toBe(10);
    const parsedIntros = introFiles.map((file) => {
      const result = ChapterIntroSchema.safeParse(JSON.parse(readFileSync(file, "utf8")));
      expect(result.success, `${file} should be valid`).toBe(true);
      return result.success ? result.data : null;
    });
    const chapters = parsedIntros.map((intro) => intro?.chapter).sort();
    expect(new Set(chapters).size).toBe(10);
    for (const intro of parsedIntros) {
      if (!intro) continue;
      expect(intro.review.status).toBe("published");
      expect(intro.review.lastReviewed).toBeTruthy();
      expect(intro.narration.join(" ").length).toBeGreaterThan(1200);
      expect(intro.concepts.length).toBeGreaterThanOrEqual(4);
      expect(intro.terms.length).toBeGreaterThanOrEqual(4);
      expect(intro.animation.kind).toBeTruthy();
      expect(intro.check, `${intro.id} needs a quick check`).toBeTruthy();
    }
    expect(parsedIntros.some((intro) => intro?.concepts.some((concept) => /coulomb/i.test(concept.body) && /coulomb|\bC\b/i.test(concept.unit ?? "")))).toBe(true);
  });

  it("teaches every lesson from scratch before practice", () => {
    for (const { file, result } of parsed) {
      if (!result.success) continue;
      const screens = result.data.screens;
      expect(screens[0]?.type, `${file} should start with an explain screen`).toBe("explain");
      const explains = screens.filter((screen) => screen.type === "explain");
      expect(explains.some((screen) => (screen.keyPoints?.length ?? 0) > 0), `${file} needs keyPoints`).toBe(true);
      expect(explains.some((screen) => Boolean(screen.workedExample)), `${file} needs a worked example`).toBe(true);
      expect(screens[0]?.type === "explain" && Boolean(screens[0].animation), `${file} should open with an animated explanation`).toBe(true);
      for (const screen of explains) {
        expect(Boolean(screen.animation), `${file} explain screen ${screen.id} needs an animation`).toBe(true);
      }
      expect(explains.some((screen) => Boolean(screen.formula)), `${file} needs at least one explained formula`).toBe(true);
      expect(explains.filter((screen) => Boolean(screen.analogy)).length, `${file} needs at least two everyday analogies`).toBeGreaterThanOrEqual(2);
    }
  });

  it("keeps every explanation short, interactive and expandable", () => {
    for (const { file, result } of parsed) {
      if (!result.success) continue;
      for (const screen of result.data.screens) {
        if (screen.type !== "explain") continue;
        expect(screen.check, `${file} explain screen ${screen.id} needs a quick check`).toBeTruthy();
        expect(screen.body.length, `${file} explain screen ${screen.id} body should stay short`).toBeLessThanOrEqual(500);
        expect(screen.deepDive?.length ?? 0, `${file} explain screen ${screen.id} should keep the deeper notes`).toBeGreaterThanOrEqual(1);
      }
      const first = result.data.screens[0];
      expect(first?.type === "explain" && Boolean(first.check), `${file} should start with an interactive quick check`).toBe(true);
    }
  });

  it("gives every screen a switchable English and Hinglish narration", () => {
    const devanagari = /[\u0900-\u097f]/;
    for (const { file, result } of parsed) {
      if (!result.success) continue;
      for (const screen of result.data.screens) {
        expect(screen.say, `${file} screen ${screen.id} needs English narration`).toBeTruthy();
        expect(screen.sayHi, `${file} screen ${screen.id} needs Hinglish narration`).toBeTruthy();
        expect(screen.sayHi, `${file} screen ${screen.id} Hinglish should be Roman-script, not Devanagari`).not.toMatch(devanagari);
        expect(screen.sayHi, `${file} screen ${screen.id} Hinglish should differ from English`).not.toBe(screen.say);
      }
    }
    for (const file of introFiles) {
      const result = ChapterIntroSchema.safeParse(JSON.parse(readFileSync(file, "utf8")));
      if (!result.success) continue;
      const intro = result.data;
      expect(intro.narrationHi, `${intro.id} needs Hinglish narration`).toBeTruthy();
      expect(intro.narrationHi?.length, `${intro.id} Hinglish narration should match paragraph count`).toBe(intro.narration.length);
      for (const paragraph of intro.narrationHi ?? []) {
        expect(paragraph, `${intro.id} Hinglish should be Roman-script, not Devanagari`).not.toMatch(devanagari);
      }
    }
  });
});
