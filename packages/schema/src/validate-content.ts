#!/usr/bin/env tsx
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { z } from "zod";
import { ChapterIntroSchema, LessonSchema } from "./index";

const repoRoot = resolve(import.meta.dirname, "../../..");
const contentDir = resolve(process.argv[2] ?? join(repoRoot, "content"));

function findJsonFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir).sort()) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...findJsonFiles(full));
    } else if (entry.endsWith(".json")) {
      files.push(full);
    }
  }
  return files;
}

let files: string[];
try {
  files = findJsonFiles(contentDir);
} catch (error) {
  console.error(`Could not read content directory: ${contentDir}`);
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

if (files.length === 0) {
  console.error(`No lesson JSON files found in ${contentDir}`);
  process.exit(1);
}

let failures = 0;
const seenIds = new Map<string, string>();
const introFiles: string[] = [];
const lessonFiles: string[] = [];
for (const file of files) {
  if (relative(contentDir, file).split(/[\\/]/)[0] === "introductions") introFiles.push(file);
  else lessonFiles.push(file);
}

for (const file of lessonFiles) {
  const rel = relative(repoRoot, file);
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    failures += 1;
    console.error(`✖ ${rel}\n  Invalid JSON: ${error instanceof Error ? error.message : String(error)}`);
    continue;
  }

  const result = LessonSchema.safeParse(raw);
  if (!result.success) {
    failures += 1;
    console.error(`✖ ${rel}\n${z.prettifyError(result.error).replace(/^/gm, "  ")}`);
    continue;
  }

  const lesson = result.data;
  const previous = seenIds.get(lesson.id);
  if (previous) {
    failures += 1;
    console.error(`✖ ${rel}\n  Duplicate id '${lesson.id}' (already used by ${previous}).`);
    continue;
  }
  seenIds.set(lesson.id, rel);
  console.log(`✔ ${rel}  (${lesson.screens.length} screens, review: ${lesson.review.status})`);
}

for (const file of introFiles) {
  const rel = relative(repoRoot, file);
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    failures += 1;
    console.error(`✖ ${rel}\n  Invalid JSON: ${error instanceof Error ? error.message : String(error)}`);
    continue;
  }

  const result = ChapterIntroSchema.safeParse(raw);
  if (!result.success) {
    failures += 1;
    console.error(`✖ ${rel}\n${z.prettifyError(result.error).replace(/^/gm, "  ")}`);
    continue;
  }

  const intro = result.data;
  const previous = seenIds.get(intro.id);
  if (previous) {
    failures += 1;
    console.error(`✖ ${rel}\n  Duplicate id '${intro.id}' (already used by ${previous}).`);
    continue;
  }
  seenIds.set(intro.id, rel);
  console.log(`✔ ${rel}  (chapter intro: ${intro.concepts.length} concepts, review: ${intro.review.status})`);
}

if (failures > 0) {
  console.error(`\n${failures} of ${files.length} content file(s) failed validation.`);
  process.exit(1);
}

console.log(`\nAll ${lessonFiles.length} lesson file(s) and ${introFiles.length} chapter intro file(s) passed schema validation.`);
