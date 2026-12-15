import { LessonSchema, type Lesson } from "@volt/schema";

export interface LessonMeta {
  id: string;
  board: string;
  class: number;
  subject: string;
  chapter: string;
  title: string;
  language: string;
  estimatedMinutes: number;
  screenCount: number;
  path: string;
}

let manifestPromise: Promise<LessonMeta[]> | null = null;
const lessonPromises = new Map<string, Promise<Lesson>>();

export function loadManifest(): Promise<LessonMeta[]> {
  if (!manifestPromise) {
    manifestPromise = fetch("/lessons/manifest.json")
      .then((response) => {
        if (!response.ok) throw new Error("Could not load the lesson list.");
        return response.json() as Promise<{ lessons: LessonMeta[] }>;
      })
      .then((data) => {
        if (!Array.isArray(data.lessons)) throw new Error("Lesson list is malformed.");
        return data.lessons;
      })
      .catch((error) => {
        manifestPromise = null;
        throw error;
      });
  }
  return manifestPromise;
}

export function loadLesson(meta: LessonMeta): Promise<Lesson> {
  const cached = lessonPromises.get(meta.id);
  if (cached) return cached;
  const promise = fetch(meta.path)
    .then((response) => {
      if (!response.ok) throw new Error("Could not load this lesson.");
      return response.json() as Promise<unknown>;
    })
    .then((raw) => {
      const parsed = LessonSchema.safeParse(raw);
      if (!parsed.success) throw new Error("This lesson failed validation and cannot be shown.");
      return parsed.data;
    })
    .catch((error) => {
      lessonPromises.delete(meta.id);
      throw error;
    });
  lessonPromises.set(meta.id, promise);
  return promise;
}
