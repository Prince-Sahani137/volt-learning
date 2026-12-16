import type { LessonMeta } from "./content";

/** Classes Volt currently shows a shelf for. */
export const CLASS_OPTIONS = [
  { id: 12, label: "Class 12", blurb: "Board year" },
  { id: 10, label: "Class 10", blurb: "Foundation year" },
] as const;

export type ClassId = (typeof CLASS_OPTIONS)[number]["id"];

export const SUBJECT_ORDER = ["physics", "chemistry", "maths", "biology"] as const;
export type SubjectId = (typeof SUBJECT_ORDER)[number];

export interface SubjectInfo {
  id: SubjectId;
  name: string;
  emoji: string;
  blurb: string;
}

export const SUBJECT_INFO: Record<SubjectId, SubjectInfo> = {
  physics: {
    id: "physics",
    name: "Physics",
    emoji: "⚡",
    blurb: "Charges, forces, fields and the rules that tie them together.",
  },
  chemistry: {
    id: "chemistry",
    name: "Chemistry",
    emoji: "🧪",
    blurb: "Atoms, bonds, reactions and the maths behind the lab.",
  },
  maths: {
    id: "maths",
    name: "Maths",
    emoji: "📐",
    blurb: "Algebra, calculus and geometry you can see and move.",
  },
  biology: {
    id: "biology",
    name: "Biology",
    emoji: "🧬",
    blurb: "Cells, systems and inheritance, one idea at a time.",
  },
};

interface ChapterCopy {
  title: string;
  blurb: string;
}

/** Display copy for chapters. New chapters fall back to a humanised id. */
const CHAPTER_COPY: Record<string, ChapterCopy> = {
  electrostatics: {
    title: "Electric Charges and Fields",
    blurb: "Charge, Coulomb's law, electric fields, field lines, flux and Gauss's law.",
  },
  "electrostatic-potential": {
    title: "Electrostatic Potential and Capacitance",
    blurb: "Potential, potential energy, equipotentials, capacitors and dielectrics.",
  },
  "current-electricity": {
    title: "Current Electricity",
    blurb: "Ohm's law, resistance, series and parallel circuits, EMF and internal resistance.",
  },
  "moving-charges-magnetism": {
    title: "Moving Charges and Magnetism",
    blurb: "Magnetic force, circular motion, the cyclotron and velocity selectors.",
  },
  "magnetism-matter": {
    title: "Magnetism and Matter",
    blurb: "Bar magnets, Earth's magnetism, dip needles and magnetic materials.",
  },
  "electromagnetic-induction": {
    title: "Electromagnetic Induction",
    blurb: "Flux, Faraday's law, Lenz's law, self-inductance and mutual inductance.",
  },
  "alternating-current": {
    title: "Alternating Current",
    blurb: "RMS values, phasors, reactance, series LCR circuits and resonance.",
  },
  "electromagnetic-waves": {
    title: "Electromagnetic Waves",
    blurb: "Displacement current, plane EM waves and the electromagnetic spectrum.",
  },
  "ray-optics": {
    title: "Ray Optics and Optical Instruments",
    blurb: "Lenses, image formation, magnification, power and magnifying glasses.",
  },
  "wave-optics": {
    title: "Wave Optics",
    blurb: "Young's double slit, diffraction, polarisation and Malus's law.",
  },
};

const CHAPTER_ORDER: Record<SubjectId, string[]> = {
  physics: [
    "electrostatics",
    "electrostatic-potential",
    "current-electricity",
    "moving-charges-magnetism",
    "magnetism-matter",
    "electromagnetic-induction",
    "alternating-current",
    "electromagnetic-waves",
    "ray-optics",
    "wave-optics",
  ],
  chemistry: [],
  maths: [],
  biology: [],
};

export interface ChapterGroup {
  id: string;
  title: string;
  blurb: string;
  lessons: LessonMeta[];
  screenCount: number;
  minutes: number;
}

export interface SubjectGroup {
  info: SubjectInfo;
  chapters: ChapterGroup[];
  lessonCount: number;
  screenCount: number;
}

export interface ClassGroup {
  id: ClassId;
  label: string;
  blurb: string;
  subjects: SubjectGroup[];
  lessonCount: number;
}

function humanise(id: string): string {
  const words = id.replace(/[-_]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function chapterCopy(subject: SubjectId, chapter: string): ChapterCopy {
  return CHAPTER_COPY[`${subject}:${chapter}`] ?? CHAPTER_COPY[chapter] ?? { title: humanise(chapter), blurb: "" };
}

export function buildSubjectGroup(subject: SubjectId, lessons: LessonMeta[]): SubjectGroup {
  const mine = lessons.filter((lesson) => lesson.subject === subject);
  const byChapter = new Map<string, LessonMeta[]>();
  for (const lesson of mine) {
    const list = byChapter.get(lesson.chapter) ?? [];
    list.push(lesson);
    byChapter.set(lesson.chapter, list);
  }

  const order = CHAPTER_ORDER[subject];
  const chapters = [...byChapter.entries()]
    .map(([id, chapterLessons]) => {
      const copy = chapterCopy(subject, id);
      return {
        id,
        title: copy.title,
        blurb: copy.blurb,
        lessons: chapterLessons,
        screenCount: chapterLessons.reduce((sum, lesson) => sum + lesson.screenCount, 0),
        minutes: chapterLessons.reduce((sum, lesson) => sum + lesson.estimatedMinutes, 0),
      };
    })
    .sort((a, b) => {
      const ai = order.indexOf(a.id);
      const bi = order.indexOf(b.id);
      if (ai !== bi) return (ai === -1 ? order.length : ai) - (bi === -1 ? order.length : bi);
      return a.title.localeCompare(b.title);
    });

  return {
    info: SUBJECT_INFO[subject],
    chapters,
    lessonCount: mine.length,
    screenCount: mine.reduce((sum, lesson) => sum + lesson.screenCount, 0),
  };
}

export function buildClassGroup(classId: ClassId, lessons: LessonMeta[]): ClassGroup {
  const option = CLASS_OPTIONS.find((item) => item.id === classId) ?? CLASS_OPTIONS[0];
  const inClass = lessons.filter((lesson) => lesson.class === classId);
  const subjects = SUBJECT_ORDER.map((subject) => buildSubjectGroup(subject, inClass));
  return {
    id: option.id,
    label: option.label,
    blurb: option.blurb,
    subjects,
    lessonCount: subjects.reduce((sum, subject) => sum + subject.lessonCount, 0),
  };
}

export function parseClassId(value: string | undefined): ClassId | null {
  const numeric = Number(value);
  return CLASS_OPTIONS.some((option) => option.id === numeric) ? (numeric as ClassId) : null;
}

export function parseSubjectId(value: string | undefined): SubjectId | null {
  return SUBJECT_ORDER.find((subject) => subject === value) ?? null;
}

export function subjectPath(classId: ClassId, subject: SubjectId): string {
  return `/class/${classId}/${subject}`;
}

export function chapterPath(classId: ClassId, subject: SubjectId, chapter: string): string {
  return `/class/${classId}/${subject}/${chapter}`;
}
