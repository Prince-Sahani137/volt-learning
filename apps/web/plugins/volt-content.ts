import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import type { Plugin } from "vite";

export interface ContentIntroMeta {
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

export interface ContentLessonMeta {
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

function walkJsonFiles(dir: string): string[] {
  const files: string[] = [];
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir).sort()) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...walkJsonFiles(full));
    else if (entry.endsWith(".json")) files.push(full);
  }
  return files;
}

function buildManifest(contentDir: string, options: { publishedOnly?: boolean } = {}): {
  lessons: ContentLessonMeta[];
  intros: ContentIntroMeta[];
} {
  const files = walkJsonFiles(contentDir);
  const seen = new Set<string>();
  const entries = files
    .filter((file) => relative(contentDir, file).split(sep)[0] !== "introductions")
    .map((file) => {
      const raw = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
      const rel = relative(contentDir, file).split(sep).join("/");
      const id = String(raw.id);
      if (seen.has(id)) throw new Error(`Duplicate lesson id '${id}' in content.`);
      seen.add(id);
      const review = raw.review as { status?: unknown } | undefined;
      return {
        published: review?.status === "published",
        meta: {
          id,
          board: String(raw.board),
          class: Number(raw.class),
          subject: String(raw.subject),
          chapter: String(raw.chapter),
          title: String(raw.title),
          language: String(raw.language),
          estimatedMinutes: Number(raw.estimatedMinutes),
          screenCount: Array.isArray(raw.screens) ? raw.screens.length : 0,
          path: `/lessons/${rel}`,
        },
      };
    });

  const introDir = join(contentDir, "introductions");
  const introFiles = walkJsonFiles(introDir);
  const introSeen = new Set<string>();
  const introEntries = introFiles.map((file) => {
    const raw = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    const rel = relative(contentDir, file).split(sep).join("/");
    const id = String(raw.id);
    if (introSeen.has(id)) throw new Error(`Duplicate chapter intro id '${id}' in content.`);
    introSeen.add(id);
    const review = raw.review as { status?: unknown } | undefined;
    return {
      published: review?.status === "published",
      meta: {
        id,
        board: String(raw.board),
        class: Number(raw.class),
        subject: String(raw.subject),
        chapter: String(raw.chapter),
        title: String(raw.title),
        tagline: String(raw.tagline),
        estimatedMinutes: Number(raw.estimatedMinutes),
        path: `/lessons/${rel}`,
      },
    };
  });

  return {
    lessons: entries.filter((entry) => !options.publishedOnly || entry.published).map((entry) => entry.meta),
    intros: introEntries.filter((entry) => !options.publishedOnly || entry.published).map((entry) => entry.meta),
  };
}

/**
 * Serves the repo-level `content/` directory as static JSON at `/lessons/...`
 * in dev, and emits the same files plus `manifest.json` into the build output.
 * Lessons stay data files that can be updated without touching app code.
 */
export function voltContent(options: { contentDir: string; outDir: string }): Plugin {
  const contentRoot = resolve(options.contentDir);
  return {
    name: "volt-content",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? "").split("?")[0] ?? "";
        if (!url.startsWith("/lessons/")) return next();

        if (url === "/lessons/manifest.json") {
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.setHeader("Cache-Control", "no-store");
          res.end(JSON.stringify(buildManifest(contentRoot)));
          return;
        }

        const rel = decodeURIComponent(url.slice("/lessons/".length));
        const file = resolve(contentRoot, rel);
        const isInside = file === contentRoot || file.startsWith(contentRoot + sep);
        if (!isInside || !file.endsWith(".json") || !existsSync(file)) {
          res.statusCode = 404;
          res.end("Lesson not found");
          return;
        }
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        createReadStream(file).pipe(res);
      });
    },
    generateBundle() {
      const manifest = buildManifest(contentRoot, { publishedOnly: true });
      for (const item of [...manifest.lessons, ...manifest.intros]) {
        const rel = item.path.replace(/^\/lessons\//, "");
        const source = readFileSync(join(contentRoot, rel), "utf8");
        this.emitFile({ type: "asset", fileName: `lessons/${rel}`, source });
      }
      this.emitFile({
        type: "asset",
        fileName: "lessons/manifest.json",
        source: `${JSON.stringify(manifest, null, 2)}\n`,
      });
    },
  };
}
