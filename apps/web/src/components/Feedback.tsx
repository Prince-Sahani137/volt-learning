import type { ScreenType } from "@volt/schema";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "./Button";
import { CloseIcon, FlagIcon } from "./icons";
import { cn } from "@/lib/cn";
import {
  FEEDBACK_NOTE_MAX,
  FEEDBACK_REASONS,
  countForLesson,
  entriesForLesson,
  feedbackKey,
  normalizeFeedbackNote,
  reasonLabel,
  type FeedbackReason,
} from "@/lib/feedback";
import { useFeedbackStore } from "@/lib/store";

function Modal({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="anim-slide-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-4xl border-2 border-ink/15 bg-cream p-5 shadow-2xl outline-none dark:border-white/15 dark:bg-ink-soft sm:rounded-4xl sm:p-6"
        style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id={titleId} className="text-xl font-black leading-tight">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 line-clamp-2 text-sm font-bold text-ink/55 dark:text-cream/55">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink/55 transition hover:bg-ink/10 hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:text-cream/55 dark:hover:bg-white/10 dark:hover:text-cream"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

export function ConfusingButton({
  lessonId,
  screenId,
  screenType,
  screenTitle,
}: {
  lessonId: string;
  screenId: string;
  screenType: ScreenType;
  screenTitle: string;
}) {
  const stored = useFeedbackStore((state) => state.entries[feedbackKey(lessonId, screenId)]);
  const saveFeedback = useFeedbackStore((state) => state.save);
  const removeFeedback = useFeedbackStore((state) => state.remove);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<FeedbackReason>("explanation");
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!open) return;
    setReason(stored?.reason ?? "explanation");
    setNote(stored?.note ?? "");
  }, [open, stored]);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 3200);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const submit = () => {
    saveFeedback({
      lessonId,
      screenId,
      screenType,
      screenTitle,
      reason,
      note: normalizeFeedbackNote(note),
      createdAt: new Date().toISOString(),
    });
    setOpen(false);
    setSaved(true);
  };

  return (
    <div className="mt-6 flex min-h-8 items-center justify-end">
      {saved ? (
        <p role="status" className="text-sm font-extrabold text-mint">
          ✓ Thanks — saved on this device.
        </p>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50",
            stored
              ? "bg-volt/30 text-ink hover:bg-volt/50 dark:text-cream"
              : "text-ink/45 hover:bg-ink/5 hover:text-ink dark:text-cream/45 dark:hover:bg-white/10 dark:hover:text-cream",
          )}
        >
          <span aria-hidden="true">😕</span>
          {stored ? "Reported — edit" : "Something confusing?"}
        </button>
      )}

      {open ? (
        <Modal title="What's confusing?" subtitle={screenTitle} onClose={() => setOpen(false)}>
          <fieldset>
            <legend className="mb-2 text-sm font-extrabold uppercase tracking-wide text-ink/55 dark:text-cream/55">
              Pick one
            </legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {FEEDBACK_REASONS.map((item) => {
                const active = reason === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setReason(item.id)}
                    className={cn(
                      "flex items-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-left text-sm font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50",
                      active
                        ? "border-ink bg-volt/30 dark:border-cream"
                        : "border-ink/12 bg-white hover:border-ink/30 dark:border-white/12 dark:bg-ink/40 dark:hover:border-white/30",
                    )}
                  >
                    <span aria-hidden="true">{item.emoji}</span>
                    {item.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <label htmlFor="feedback-note" className="mt-4 block text-sm font-extrabold uppercase tracking-wide text-ink/55 dark:text-cream/55">
            Anything else? (optional)
          </label>
          <textarea
            id="feedback-note"
            value={note}
            onChange={(event) => setNote(event.target.value.slice(0, FEEDBACK_NOTE_MAX))}
            rows={3}
            maxLength={FEEDBACK_NOTE_MAX}
            placeholder="e.g. the flux sign flips too fast"
            className="mt-2 w-full resize-none rounded-2xl border-2 border-ink/15 bg-white px-3 py-2.5 text-base font-bold outline-none transition placeholder:font-bold placeholder:text-ink/30 focus:border-volt-deep focus:ring-4 focus:ring-volt/40 dark:border-white/15 dark:bg-ink/40 dark:placeholder:text-cream/30"
          />
          <div className="mt-1 flex items-center justify-between gap-2 text-xs font-bold text-ink/45 dark:text-cream/45">
            <span>Stored on this device. If sync is on, this note goes with your progress.</span>
            <span>
              {note.length}/{FEEDBACK_NOTE_MAX}
            </span>
          </div>

          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            {stored ? (
              <button
                type="button"
                onClick={() => {
                  removeFeedback(lessonId, screenId);
                  setOpen(false);
                }}
                className="rounded-full px-3 py-2 text-sm font-extrabold text-coral underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50"
              >
                Remove report
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setOpen(false)} className="flex-1 sm:flex-none">
                Cancel
              </Button>
              <Button onClick={submit} className="flex-1 sm:flex-none">
                {stored ? "Update report" : "Save feedback"}
              </Button>
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

export function TeacherFeedbackButton({ lessonId }: { lessonId: string }) {
  const entries = useFeedbackStore((state) => state.entries);
  const remove = useFeedbackStore((state) => state.remove);
  const clearLesson = useFeedbackStore((state) => state.clearLesson);
  const [open, setOpen] = useState(false);
  const list = entriesForLesson(entries, lessonId);
  const count = countForLesson(entries, lessonId);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50",
          count > 0
            ? "border-coral/50 bg-coral/15 text-ink dark:text-cream"
            : "border-ink/10 bg-white text-ink/55 hover:border-ink/30 dark:border-white/10 dark:bg-ink-soft dark:text-cream/55",
        )}
      >
        <FlagIcon className="h-3.5 w-3.5" />
        Class feedback
        <span
          className={cn(
            "rounded-full px-1.5 text-[11px] font-black",
            count > 0 ? "bg-coral text-ink" : "bg-ink/10 dark:bg-white/10",
          )}
        >
          {count}
        </span>
      </button>

      {open ? (
        <Modal title="Class feedback" subtitle="Flags saved by students on this device" onClose={() => setOpen(false)}>
          {list.length === 0 ? (
            <p className="rounded-2xl border-2 border-dashed border-ink/15 px-4 py-6 text-center text-sm font-bold text-ink/55 dark:border-white/15 dark:text-cream/55">
              No flagged screens yet. Students tap <span className="whitespace-nowrap">“😕 Something confusing?”</span> under
              a screen, and reports collect here.
            </p>
          ) : (
            <ul className="space-y-2">
              {list.map((entry) => (
                <li
                  key={`${entry.lessonId}::${entry.screenId}`}
                  className="rounded-2xl border-2 border-ink/12 bg-white px-3.5 py-3 dark:border-white/12 dark:bg-ink/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm font-extrabold leading-snug">{entry.screenTitle}</p>
                      <p className="mt-1 text-xs font-extrabold uppercase tracking-wide text-coral">
                        {reasonLabel(entry.reason)}
                      </p>
                      {entry.note ? (
                        <p className="mt-1 text-sm font-bold text-ink/70 dark:text-cream/70">“{entry.note}”</p>
                      ) : null}
                      <p className="mt-1 text-xs font-bold text-ink/40 dark:text-cream/40">
                        {new Date(entry.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(entry.lessonId, entry.screenId)}
                      aria-label={`Remove report for ${entry.screenTitle}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink/45 transition hover:bg-coral/15 hover:text-coral focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:text-cream/45"
                    >
                      <CloseIcon className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex items-center justify-between gap-2">
            {list.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  clearLesson(lessonId);
                  setOpen(false);
                }}
                className="rounded-full px-2 py-2 text-sm font-extrabold text-coral underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50"
              >
                Clear all for this lesson
              </button>
            ) : (
              <span />
            )}
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
