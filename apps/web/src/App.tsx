import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router";
import { ButtonLink } from "@/components/ButtonLink";
import { Volt } from "@/components/Volt";
import { unlockAudio } from "@/lib/sound";
import { useSettingsStore } from "@/lib/store";
import { ChapterPage } from "@/screens/ChapterPage";
import { HomePage } from "@/screens/HomePage";
import { IntroPage } from "@/screens/IntroPage";
import { LessonPage } from "@/screens/LessonPage";
import { SubjectPage } from "@/screens/SubjectPage";
import { SyncPage } from "@/screens/SyncPage";

function NotFoundPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
      <Volt mood="thinking" className="h-32 w-32" />
      <h1 className="mt-4 text-3xl font-black">This page went off the grid</h1>
      <p className="mt-2 max-w-sm text-sm font-bold text-ink/60 dark:text-cream/60">
        We couldn't find that page. Let's get you back to the lessons.
      </p>
      <ButtonLink to="/" size="lg" className="mt-6">
        Go to lessons
      </ButtonLink>
    </main>
  );
}

function ClassRedirect() {
  const { classId } = useParams<{ classId: string }>();
  return <Navigate to={classId === "10" ? "/?class=10" : "/"} replace />;
}

export function App() {
  const theme = useSettingsStore((state) => state.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  // Browsers only allow audio after a user gesture; unlock on the first one.
  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true, passive: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/class/:classId" element={<ClassRedirect />} />
        <Route path="/class/:classId/:subject" element={<SubjectPage />} />
        <Route path="/class/:classId/:subject/:chapterId" element={<ChapterPage />} />
        <Route path="/intro/:introId" element={<IntroPage />} />
        <Route path="/lesson/:lessonId" element={<LessonPage />} />
        <Route path="/data" element={<SyncPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
