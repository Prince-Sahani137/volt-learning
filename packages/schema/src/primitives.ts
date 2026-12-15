import { z } from "zod";

/** Lowercase kebab-case identifier used for lessons, screens, options and items. */
export const IdSchema = z
  .string()
  .min(2)
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    error: "Use lowercase kebab-case (letters, digits and single hyphens only).",
  });

/** Inclusive numeric range for slider-driven widgets. */
export const RangeSchema = z
  .strictObject({
    min: z.number(),
    max: z.number(),
    step: z.number().positive().optional(),
  })
  .superRefine((range, ctx) => {
    if (range.min >= range.max) {
      ctx.addIssue({
        code: "custom",
        message: "Range 'min' must be less than 'max'.",
        path: ["min"],
      });
    }
  });
