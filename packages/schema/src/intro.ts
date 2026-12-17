import { z } from "zod";
import { AnimationSchema } from "./animations";
import { IdSchema } from "./primitives";
import { ReviewSchema, SourceSchema } from "./lesson";
import { QuickCheckSchema } from "./screens";

/**
 * A chapter-level introduction that sits before Lesson 1 and assumes the
 * reader knows nothing yet: what the topic is about, the basic quantities,
 * what they are measured in, and the everyday picture behind them.
 */
export const IntroConceptSchema = z.strictObject({
  id: IdSchema,
  title: z.string().trim().min(2).max(80),
  body: z.string().trim().min(1).max(900),
  unit: z.string().trim().min(1).max(80).optional(),
  formula: z.string().trim().min(1).max(120).optional(),
});

export const IntroTermSchema = z.strictObject({
  term: z.string().trim().min(1).max(48),
  meaning: z.string().trim().min(1).max(200),
  unit: z.string().trim().min(1).max(48).optional(),
});

export const ChapterIntroSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    id: IdSchema,
    board: z.enum(["cbse"]),
    class: z.union([z.literal(10), z.literal(11), z.literal(12)]),
    subject: z.enum(["physics", "chemistry", "maths", "biology"]),
    chapter: IdSchema,
    title: z.string().trim().min(3).max(100),
    tagline: z.string().trim().min(3).max(220),
    estimatedMinutes: z.number().int().min(3).max(20),
    /** Long, teacher-style introduction, shown as paragraphs and read aloud. */
    narration: z.array(z.string().trim().min(1).max(900)).min(2).max(5),
    /** Hinglish (Roman-script Hindi + English terms) version of the narration. */
    narrationHi: z.array(z.string().trim().min(1).max(900)).min(2).max(5).optional(),
    animation: AnimationSchema,
    /** One-tap check shown right after the animated demonstration. */
    check: QuickCheckSchema.optional(),
    concepts: z.array(IntroConceptSchema).min(4).max(6),
    terms: z.array(IntroTermSchema).min(4).max(8),
    sources: z.array(SourceSchema).min(1).max(6),
    review: ReviewSchema,
  })
  .superRefine((intro, ctx) => {
    const conceptIds = new Set<string>();
    intro.concepts.forEach((concept, index) => {
      if (conceptIds.has(concept.id)) {
        ctx.addIssue({
          code: "custom",
          message: `Duplicate concept id '${concept.id}'.`,
          path: ["concepts", index, "id"],
        });
      }
      conceptIds.add(concept.id);
    });
    if (intro.check) {
      const optionIds = new Set<string>();
      let correctCount = 0;
      intro.check.options.forEach((option, index) => {
        if (optionIds.has(option.id)) {
          ctx.addIssue({
            code: "custom",
            message: `Duplicate option id '${option.id}'.`,
            path: ["check", "options", index, "id"],
          });
        }
        optionIds.add(option.id);
        if (option.correct) correctCount += 1;
      });
      if (correctCount !== 1) {
        ctx.addIssue({
          code: "custom",
          message: `Exactly one option must be correct (found ${correctCount}).`,
          path: ["check", "options"],
        });
      }
    }
  });

export type ChapterIntro = z.infer<typeof ChapterIntroSchema>;
export type IntroConcept = z.infer<typeof IntroConceptSchema>;
export type IntroTerm = z.infer<typeof IntroTermSchema>;
