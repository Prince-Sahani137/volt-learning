import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { getSystemVoices, previewVoice, stopSpeaking } from "@/lib/sound";
import { useSettingsStore } from "@/lib/store";
import { isNaturalVoice, pickBestVoice, sortVoices, voiceOptionLabel } from "@/lib/voices";
import { CloseIcon, VolumeOnIcon } from "./icons";

/**
 * Narrator voice picker: lists the voices exposed by the device, auto-selects
 * the most natural voice for the active narration language, and explains how
 * to get better voices when only basic system voices are installed.
 */
export function VoiceSettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const titleId = useId();
  const narrationLanguage = useSettingsStore((state) => state.narrationLanguage);
  const storedVoiceURI = useSettingsStore((state) => state.voiceURI);
  const setVoiceURI = useSettingsStore((state) => state.setVoiceURI);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!open) return;
    const load = () => setVoices(getSystemVoices());
    load();
    try {
      window.speechSynthesis?.addEventListener?.("voiceschanged", load);
    } catch {
      // ignore
    }
    return () => {
      try {
        window.speechSynthesis?.removeEventListener?.("voiceschanged", load);
      } catch {
        // ignore
      }
      stopSpeaking();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const sorted = sortVoices(voices, narrationLanguage);
  const autoVoice = pickBestVoice(voices, narrationLanguage, null);
  const selectedURI = storedVoiceURI && voices.some((voice) => voice.voiceURI === storedVoiceURI) ? storedVoiceURI : "";
  const activeVoice = pickBestVoice(voices, narrationLanguage, selectedURI || null);
  const hasNatural = voices.some((voice) => isNaturalVoice(voice));
  const activeIsNatural = isNaturalVoice(activeVoice);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="anim-slide-up max-h-[88vh] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-ink/15 bg-white p-5 shadow-2xl dark:border-white/15 dark:bg-ink-soft sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="text-xl font-black">
              Narrator voice
            </h2>
            <p className="mt-1 text-sm font-bold text-ink/55 dark:text-cream/55">
              Currently reading in{" "}
              <span className="font-black text-ink dark:text-cream">
                {narrationLanguage === "hinglish" ? "Hinglish" : "English"}
              </span>
              . Auto picks the most natural voice for each language.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close voice settings"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-ink/10 text-ink/60 transition hover:border-ink/30 hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:border-white/10 dark:text-cream/60 dark:hover:border-white/30 dark:hover:text-cream"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <label htmlFor={`${titleId}-select`} className="mt-5 block text-xs font-black uppercase tracking-wide text-ink/55 dark:text-cream/55">
          Voice
        </label>
        <select
          id={`${titleId}-select`}
          value={selectedURI}
          onChange={(event) => setVoiceURI(event.target.value || null)}
          disabled={voices.length === 0}
          className="mt-2 w-full rounded-2xl border-2 border-ink/12 bg-white px-3.5 py-3 text-sm font-bold outline-none transition focus:border-volt-deep focus:ring-4 focus:ring-volt/40 disabled:opacity-60 dark:border-white/15 dark:bg-ink dark:text-cream"
        >
          <option value="">Auto — {autoVoice ? autoVoice.name : "best available"}</option>
          {sorted.map((voice, index) => (
            <option key={`${voice.voiceURI}-${voice.lang}-${index}`} value={voice.voiceURI}>
              {voiceOptionLabel(voice)}
            </option>
          ))}
        </select>

        {voices.length === 0 ? (
          <p className="mt-3 rounded-2xl border-2 border-sky/40 bg-sky/15 px-3.5 py-2.5 text-sm font-bold">
            No device voices detected yet. Speech synthesizers often load after the page starts — reopen this
            dialog in a moment, or check that your browser/device has a text-to-speech voice installed.
          </p>
        ) : !activeIsNatural ? (
          <div
            className={cn(
              "mt-3 rounded-2xl border-2 px-3.5 py-2.5 text-sm font-semibold leading-relaxed",
              "border-amber-400/60 bg-amber-100/70 text-ink dark:border-amber-300/40 dark:bg-amber-300/10 dark:text-cream",
            )}
          >
            <p className="font-black">Sounds robotic?</p>
            <p className="mt-1">
              {hasNatural
                ? "Pick a voice marked “natural” or “online” in the list above for a much better voice."
                : "Your device only exposes basic system voices (like eSpeak on Linux). For a natural voice, open the site in Chrome or Edge on Android/Windows (Google/Microsoft neural voices), or install a neural voice such as Piper on Linux and reload."}
            </p>
          </div>
        ) : (
          <p className="mt-3 text-sm font-extrabold text-ink dark:text-mint">Using a natural voice: {activeVoice?.name}.</p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => previewVoice(narrationLanguage, selectedURI || null)}
            disabled={voices.length === 0}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-volt px-4 text-sm font-black text-ink shadow-[0_3px_0_0_#0e1b2c] transition active:translate-y-0.5 active:shadow-none disabled:opacity-50 dark:border-volt dark:bg-volt"
          >
            <VolumeOnIcon className="h-4 w-4" /> Test voice
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center rounded-2xl border-2 border-ink/12 px-4 text-sm font-extrabold transition hover:border-ink/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:border-white/15 dark:hover:border-white/30"
          >
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
