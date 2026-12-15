import type { ExamScreen as ExamScreenType } from "@volt/schema";
import { McqQuestion } from "./McqQuestion";
import { NumericQuestion } from "./NumericQuestion";
import type { ScreenActions } from "./types";

const SOURCE_LABELS: Record<ExamScreenType["meta"]["source"], string> = {
  "cbse-board": "CBSE board pattern",
  "cbse-compartment": "CBSE compartment pattern",
  "cbse-sample": "CBSE sample paper pattern",
  "pyq-inspired": "PYQ-inspired",
};

export function ExamScreen({
  screen,
  onSolved,
  onNext,
  setMood,
  teacherMode,
}: { screen: ExamScreenType } & ScreenActions) {
  const { meta, question } = screen;

  return (
    <>
      <div className="mb-4 rounded-2xl border-2 border-volt-deep/40 bg-volt/20 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-ink px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-volt dark:bg-volt dark:text-ink">
            🏆 Exam Corner
          </span>
          <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-extrabold text-ink dark:bg-ink-soft dark:text-cream">
            {SOURCE_LABELS[meta.source]}
            {meta.year ? ` · ${meta.year}` : ""}
          </span>
        </div>
        <p className="mt-2 text-xs font-bold leading-relaxed text-ink/70 dark:text-cream/70 sm:text-sm">{meta.note}</p>
      </div>

      {question.kind === "mcq" ? (
        <McqQuestion
          prompt={question.prompt}
          options={question.options}
          hint={question.hint}
          onSolved={onSolved}
          onNext={onNext}
          setMood={setMood}
          teacherMode={teacherMode}
        />
      ) : (
        <NumericQuestion
          prompt={question.prompt}
          unit={question.unit}
          answer={question.answer}
          tolerance={question.tolerance}
          hints={question.hints}
          commonSlips={question.commonSlips}
          explanation={question.explanation}
          onSolved={onSolved}
          onNext={onNext}
          setMood={setMood}
          teacherMode={teacherMode}
        />
      )}
    </>
  );
}
