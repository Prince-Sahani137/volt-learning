import { z } from "zod";
import { IdSchema } from "./primitives";
import { ScreenSchema } from "./screens";

export const SOURCE_URL_SCHEMA = z
  .url()
  .refine((url) => url.startsWith("http://") || url.startsWith("https://"), {
    error: "URL must start with http:// or https://.",
  });

export const SourceSchema = z.strictObject({
  label: z.string().trim().min(2).max(120),
  url: SOURCE_URL_SCHEMA,
});

export const ReviewSchema = z.strictObject({
  status: z.enum(["draft", "in-review", "published"]),
  reviewers: z.array(z.string().trim().min(1).max(80)).max(5),
  lastReviewed: z.iso.date().optional(),
  notes: z.string().trim().min(1).max(500).optional(),
});

export const LessonSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    id: IdSchema,
    board: z.enum(["cbse"]),
    class: z.union([z.literal(9), z.literal(10), z.literal(11), z.literal(12)]),
    subject: z.enum(["physics", "chemistry", "maths", "biology"]),
    chapter: IdSchema,
    title: z.string().trim().min(3).max(80),
    language: z.enum(["en", "hi"]),
    estimatedMinutes: z.number().int().min(3).max(30),
    screens: z.array(ScreenSchema).min(8).max(12),
    sources: z.array(SourceSchema).min(1).max(6),
    review: ReviewSchema,
  })
  .superRefine((lesson, ctx) => {
    const seenScreenIds = new Set<string>();
    lesson.screens.forEach((screen, index) => {
      if (seenScreenIds.has(screen.id)) {
        ctx.addIssue({
          code: "custom",
          message: `Duplicate screen id '${screen.id}'.`,
          path: ["screens", index, "id"],
        });
      }
      seenScreenIds.add(screen.id);
    });

    const last = lesson.screens.at(-1);
    if (last && last.type !== "exam") {
      ctx.addIssue({
        code: "custom",
        message: "The last screen must be an 'exam' screen (Exam Corner).",
        path: ["screens", lesson.screens.length - 1, "type"],
      });
    }
  });

export type Lesson = z.infer<typeof LessonSchema>;
