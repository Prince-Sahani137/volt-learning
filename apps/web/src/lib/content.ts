import { ChapterIntroSchema, LessonSchema, type ChapterIntro, type Lesson } from "@volt/schema";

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

export interface IntroMeta {
  id: string;
  board: string;
  class: number;
  subject: string;
  chapter: string;
  title: string;
  tagline: string;
  estimatedMinutes: number;
  path: string;
}

interface ManifestData {
  lessons: LessonMeta[];
  intros: IntroMeta[];
}

let manifestPromise: Promise<ManifestData> | null = null;
const lessonPromises = new Map<string, Promise<Lesson>>();
const introPromises = new Map<string, Promise<ChapterIntro>>();

function loadManifestData(): Promise<ManifestData> {
  if (!manifestPromise) {
    manifestPromise = fetch("/lessons/manifest.json")
      .then((response) => {
        if (!response.ok) throw new Error("Could not load the lesson list.");
        return response.json() as Promise<{ lessons?: unknown; intros?: unknown }>;
      })
      .then((data) => {
        if (!Array.isArray(data.lessons)) throw new Error("Lesson list is malformed.");
        return {
          lessons: data.lessons as LessonMeta[],
          intros: Array.isArray(data.intros) ? (data.intros as IntroMeta[]) : [],
        };
      })
      .catch((error) => {
        manifestPromise = null;
        throw error;
      });
  }
  return manifestPromise;
}

export function loadManifest(): Promise<LessonMeta[]> {
  return loadManifestData().then((data) => data.lessons);
}

export function loadIntros(): Promise<IntroMeta[]> {
  return loadManifestData().then((data) => data.intros);
}

export function loadIntro(meta: IntroMeta): Promise<ChapterIntro> {
  const cached = introPromises.get(meta.id);
  if (cached) return cached;
  const promise = fetch(meta.path)
    .then((response) => {
      if (!response.ok) throw new Error("Could not load this chapter introduction.");
      return response.json() as Promise<unknown>;
    })
    .then((raw) => {
      const parsed = ChapterIntroSchema.safeParse(raw);
      if (!parsed.success) throw new Error("This chapter introduction failed validation and cannot be shown.");
      return parsed.data;
    })
    .catch((error) => {
      introPromises.delete(meta.id);
      throw error;
    });
  introPromises.set(meta.id, promise);
  return promise;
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
