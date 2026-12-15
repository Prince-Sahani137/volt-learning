import { z } from "zod";
import { RangeSchema } from "./primitives";

/**
 * Widgets are the interactive workspaces used by `explore` screens (and
 * optionally as a visual on `explain` screens). Each kind owns its config
 * schema and a fixed set of metric names it emits, so tasks stay data-only.
 *
 * Adding a new widget kind is additive and does not break schemaVersion 1.
 */

const CoulombGraphConfigSchema = z
  .strictObject({
    q1Range: RangeSchema.optional(),
    q2Range: RangeSchema.optional(),
    rRange: RangeSchema.optional(),
    initial: z
      .strictObject({
        q1: z.number().optional(),
        q2: z.number().optional(),
        r: z.number().positive().optional(),
      })
      .optional(),
  })
  .describe(
    "Charges are in microcoulombs (q1, q2) and separation r is in metres. Emits metrics: q1, q2, r, F (newtons).",
  );

const ChargeSandboxConfigSchema = z
  .strictObject({
    initialQ1: z.number().min(-10).max(10).optional(),
    initialQ2: z.number().min(-10).max(10).optional(),
    draggable: z.boolean().optional(),
  })
  .describe(
    "Two charges in microcoulombs whose signs can be flipped. Emits metrics: q1, q2, sameSign (1 or 0), distance.",
  );

const VectorAdderConfigSchema = z
  .strictObject({
    initialAngle: z.number().min(0).max(180).optional(),
  })
  .describe(
    "Two unit vectors with an adjustable angle between them. Emits metrics: resultant (0-2), angle (degrees between the vectors, 0-180).",
  );

export const WidgetSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("coulombGraph"), config: CoulombGraphConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("chargeSandbox"), config: ChargeSandboxConfigSchema.optional() }),
  z.strictObject({ kind: z.literal("vectorAdder"), config: VectorAdderConfigSchema.optional() }),
]);

export type Widget = z.infer<typeof WidgetSchema>;
export type WidgetKind = Widget["kind"];

/** Metric names each widget kind emits for `explore` task checks. */
export const WIDGET_METRICS = {
  coulombGraph: ["q1", "q2", "r", "F"],
  chargeSandbox: ["q1", "q2", "sameSign", "distance"],
  vectorAdder: ["resultant", "angle"],
} as const satisfies Record<WidgetKind, readonly string[]>;

export const TaskOpSchema = z.enum([">=", "<=", ">", "<", "==", "!="]);
export type TaskOp = z.infer<typeof TaskOpSchema>;

/**
 * Declarative completion check for an explore screen.
 * The player evaluates `metric <op> value` against the widget's live metric,
 * e.g. `{ metric: "F", op: ">=", value: 0.009 }`.
 */
export const TaskSchema = z.strictObject({
  description: z.string().trim().min(1).max(200),
  metric: z.string().trim().min(1).max(32),
  op: TaskOpSchema,
  value: z.number(),
});

export type Task = z.infer<typeof TaskSchema>;
