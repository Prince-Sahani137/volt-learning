import { useCallback, useEffect, useState } from "react";
import { loadManifest, type LessonMeta } from "./content";

/** Loads the published lesson manifest once per page and exposes a retry. */
export function useManifest() {
  const [lessons, setLessons] = useState<LessonMeta[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    loadManifest()
      .then((data) => {
        if (!cancelled) setLessons(data);
      })
      .catch((cause: unknown) => {
        if (!cancelled) setError(cause instanceof Error ? cause.message : "Could not load lessons.");
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setLessons(null);
    setError(null);
    setAttempt((value) => value + 1);
  }, []);

  return { lessons, error, reload };
}
