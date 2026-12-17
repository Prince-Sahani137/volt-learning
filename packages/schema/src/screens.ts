import { z } from "zod";
import { AnimationSchema } from "./animations";
import { IdSchema } from "./primitives";
import { TaskSchema, WidgetSchema, WIDGET_METRICS } from "./widgets";

const SaySchema = z.string().trim().min(1).max(260);
const SayHiSchema = z.string().trim().min(1).max(320);

export const ToleranceSchema = z.discriminatedUnion("mode", [
  z.strictObject({ mode: z.literal("absolute"), value: z.number().positive() }),
  z.strictObject({ mode: z.literal("relative"), value: z.number().positive().max(1) }),
]);

export type Tolerance = z.infer<typeof ToleranceSchema>;

/** True when `submitted` is within the accepted tolerance of `answer`. */
export function withinTolerance(answer: number, submitted: number, tolerance: Tolerance): boolean {
  const limit = tolerance.mode === "absolute" ? tolerance.value : Math.abs(answer) * tolerance.value;
  return Math.abs(submitted - answer) <= limit;
}

export const OptionSchema = z.strictObject({
  id: IdSchema,
  text: z.string().trim().min(1).max(180),
  correct: z.boolean(),
  explanation: z.string().trim().min(1).max(400),
});

export type PredictOption = z.infer<typeof OptionSchema>;

export const CommonSlipSchema = z.strictObject({
  value: z.number(),
  explanation: z.string().trim().min(1).max(300),
});

export type CommonSlip = z.infer<typeof CommonSlipSchema>;

const screenBase = {
  id: IdSchema,
  say: SaySchema.optional(),
  /** Hinglish (Roman-script Hindi + English terms) narration for the same screen. */
  sayHi: SayHiSchema.optional(),
};

export const WorkedExampleSchema = z.strictObject({
  title: z.string().trim().min(1).max(80).optional(),
  problem: z.string().trim().min(1).max(500),
  steps: z.array(z.string().trim().min(1).max(300)).min(1).max(8),
  answer: z.string().trim().min(1).max(200),
});

export const FormulaSymbolSchema = z.strictObject({
  symbol: z.string().trim().min(1).max(16),
  meaning: z.string().trim().min(1).max(120),
  unit: z.string().trim().min(1).max(40).optional(),
});

export const FormulaSchema = z.strictObject({
  expression: z.string().trim().min(1).max(120),
  plain: z.string().trim().min(1).max(280),
  why: z.string().trim().min(1).max(280).optional(),
  symbols: z.array(FormulaSymbolSchema).min(1).max(6),
});

/** A one-tap check that turns an explanation into an interactive step. */
export const QuickCheckSchema = z.strictObject({
  prompt: z.string().trim().min(1).max(300),
  options: z.array(OptionSchema).min(2).max(4),
  hint: z.string().trim().min(1).max(240).optional(),
});

export type QuickCheck = z.infer<typeof QuickCheckSchema>;

export const ExplainScreenSchema = z.strictObject({
  ...screenBase,
  type: z.literal("explain"),
  title: z.string().trim().min(2).max(80).optional(),
  body: z.string().trim().min(1).max(2400),
  animation: AnimationSchema.optional(),
  /** Brilliant-style quick check shown right after the short explanation. */
  check: QuickCheckSchema.optional(),
  /** Optional longer explanation, collapsed under "Go deeper" after the check. */
  deepDive: z.array(z.string().trim().min(1).max(900)).min(1).max(4).optional(),
  analogy: z.string().trim().min(1).max(320).optional(),
  formula: FormulaSchema.optional(),
  keyPoints: z.array(z.string().trim().min(1).max(220)).min(1).max(5).optional(),
  workedExample: WorkedExampleSchema.optional(),
  cta: z.string().trim().min(1).max(30).optional(),
  widget: WidgetSchema.optional(),
});

export const PredictScreenSchema = z.strictObject({
  ...screenBase,
  type: z.literal("predict"),
  prompt: z.string().trim().min(1).max(300),
  options: z.array(OptionSchema).min(2).max(6),
  hint: z.string().trim().min(1).max(240).optional(),
});

export const ExploreScreenSchema = z.strictObject({
  ...screenBase,
  type: z.literal("explore"),
  prompt: z.string().trim().min(1).max(300),
  widget: WidgetSchema,
  task: TaskSchema.optional(),
  successText: z.string().trim().min(1).max(300).optional(),
});

export const OrderScreenSchema = z.strictObject({
  ...screenBase,
  type: z.literal("order"),
  prompt: z.string().trim().min(1).max(300),
  items: z.array(z.strictObject({ id: IdSchema, text: z.string().trim().min(1).max(160) })).min(2).max(7),
  correctOrder: z.array(IdSchema).min(2).max(7),
  hint: z.string().trim().min(1).max(240).optional(),
  explanation: z.string().trim().min(1).max(400).optional(),
});

export const NumericScreenSchema = z.strictObject({
  ...screenBase,
  type: z.literal("numeric"),
  prompt: z.string().trim().min(1).max(300),
  unit: z.string().trim().min(1).max(20).optional(),
  answer: z.number(),
  tolerance: ToleranceSchema,
  hints: z.array(z.string().trim().min(1).max(200)).min(1).max(4).optional(),
  commonSlips: z.array(CommonSlipSchema).max(6).optional(),
  explanation: z.string().trim().min(1).max(400).optional(),
});

const HttpUrlSchema = z
  .url()
  .refine((url) => url.startsWith("http://") || url.startsWith("https://"), {
    error: "URL must start with http:// or https://.",
  });

export const ExamMetaSchema = z.strictObject({
  source: z.enum(["cbse-board", "cbse-compartment", "cbse-sample", "pyq-inspired"]),
  year: z.number().int().min(2000).max(2100).optional(),
  note: z.string().trim().min(3).max(240),
  link: HttpUrlSchema.optional(),
});

export const ExamQuestionSchema = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("mcq"),
    prompt: z.string().trim().min(1).max(300),
    options: z.array(OptionSchema).min(2).max(6),
    hint: z.string().trim().min(1).max(240).optional(),
  }),
  z.strictObject({
    kind: z.literal("numeric"),
    prompt: z.string().trim().min(1).max(300),
    unit: z.string().trim().min(1).max(20).optional(),
    answer: z.number(),
    tolerance: ToleranceSchema,
    hints: z.array(z.string().trim().min(1).max(200)).min(1).max(4).optional(),
    commonSlips: z.array(CommonSlipSchema).max(6).optional(),
    explanation: z.string().trim().min(1).max(400).optional(),
  }),
]);

export type ExamQuestion = z.infer<typeof ExamQuestionSchema>;

export const ExamScreenSchema = z.strictObject({
  ...screenBase,
  type: z.literal("exam"),
  meta: ExamMetaSchema,
  question: ExamQuestionSchema,
});

/* ------------------------------------------------------------------ */
/* Cross-field validation                                              */
/* ------------------------------------------------------------------ */

type Path = (string | number)[];

function checkOptions(options: PredictOption[], ctx: z.RefinementCtx, basePath: Path): void {
  const seen = new Set<string>();
  let correctCount = 0;
  options.forEach((option, index) => {
    if (seen.has(option.id)) {
      ctx.addIssue({
        code: "custom",
        message: `Duplicate option id '${option.id}'.`,
        path: [...basePath, index, "id"],
      });
    }
    seen.add(option.id);
    if (option.correct) correctCount += 1;
  });
  if (correctCount !== 1) {
    ctx.addIssue({
      code: "custom",
      message: `Exactly one option must be correct (found ${correctCount}).`,
      path: basePath,
    });
  }
}

function checkNumericQuestion(
  question: { answer: number; tolerance: Tolerance; commonSlips?: CommonSlip[] },
  ctx: z.RefinementCtx,
  basePath: Path,
): void {
  if (question.answer === 0 && question.tolerance.mode === "relative") {
    ctx.addIssue({
      code: "custom",
      message: "Relative tolerance is meaningless when the answer is 0; use absolute tolerance.",
      path: [...basePath, "tolerance"],
    });
  }
  const seenValues = new Set<number>();
  question.commonSlips?.forEach((slip, index) => {
    if (withinTolerance(question.answer, slip.value, question.tolerance)) {
      ctx.addIssue({
        code: "custom",
        message: `Common slip value ${slip.value} is within tolerance of the answer, so it would be marked correct.`,
        path: [...basePath, "commonSlips", index, "value"],
      });
    }
    if (seenValues.has(slip.value)) {
      ctx.addIssue({
        code: "custom",
        message: `Duplicate common slip value ${slip.value}.`,
        path: [...basePath, "commonSlips", index, "value"],
      });
    }
    seenValues.add(slip.value);
  });
}

function checkOrder(
  items: { id: string }[],
  correctOrder: string[],
  ctx: z.RefinementCtx,
  basePath: Path,
): void {
  const itemIds = new Set<string>();
  items.forEach((item, index) => {
    if (itemIds.has(item.id)) {
      ctx.addIssue({
        code: "custom",
        message: `Duplicate item id '${item.id}'.`,
        path: [...basePath, "items", index, "id"],
      });
    }
    itemIds.add(item.id);
  });
  if (correctOrder.length !== items.length) {
    ctx.addIssue({
      code: "custom",
      message: `correctOrder must contain every item id exactly once (expected ${items.length}, got ${correctOrder.length}).`,
      path: [...basePath, "correctOrder"],
    });
    return;
  }
  const orderSet = new Set(correctOrder);
  if (orderSet.size !== correctOrder.length) {
    ctx.addIssue({
      code: "custom",
      message: "correctOrder contains duplicate ids.",
      path: [...basePath, "correctOrder"],
    });
    return;
  }
  for (const id of correctOrder) {
    if (!itemIds.has(id)) {
      ctx.addIssue({
        code: "custom",
        message: `correctOrder refers to unknown item id '${id}'.`,
        path: [...basePath, "correctOrder"],
      });
    }
  }
}

function checkScreen(screen: Screen, ctx: z.RefinementCtx): void {
  switch (screen.type) {
    case "explain":
      if (screen.check) checkOptions(screen.check.options, ctx, ["check", "options"]);
      break;
    case "predict":
      checkOptions(screen.options, ctx, ["options"]);
      break;
    case "explore": {
      if (!screen.task) break;
      const metrics: readonly string[] = WIDGET_METRICS[screen.widget.kind];
      if (!metrics.includes(screen.task.metric)) {
        ctx.addIssue({
          code: "custom",
          message: `Metric '${screen.task.metric}' is not emitted by '${screen.widget.kind}'. Available: ${metrics.join(", ")}.`,
          path: ["task", "metric"],
        });
      }
      break;
    }
    case "order":
      checkOrder(screen.items, screen.correctOrder, ctx, []);
      break;
    case "numeric":
      checkNumericQuestion(screen, ctx, []);
      break;
    case "exam":
      if (screen.question.kind === "mcq") {
        checkOptions(screen.question.options, ctx, ["question", "options"]);
      } else {
        checkNumericQuestion(screen.question, ctx, ["question"]);
      }
      break;
  }
}

export const ScreenSchema = z
  .discriminatedUnion("type", [
    ExplainScreenSchema,
    PredictScreenSchema,
    ExploreScreenSchema,
    OrderScreenSchema,
    NumericScreenSchema,
    ExamScreenSchema,
  ])
  .superRefine(checkScreen);

export type Screen = z.infer<typeof ScreenSchema>;
export type ScreenType = Screen["type"];
export type ExplainScreen = z.infer<typeof ExplainScreenSchema>;
export type PredictScreen = z.infer<typeof PredictScreenSchema>;
export type ExploreScreen = z.infer<typeof ExploreScreenSchema>;
export type OrderScreen = z.infer<typeof OrderScreenSchema>;
export type NumericScreen = z.infer<typeof NumericScreenSchema>;
export type ExamScreen = z.infer<typeof ExamScreenSchema>;
