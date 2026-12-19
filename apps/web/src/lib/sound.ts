import { useSettingsStore, type NarrationLanguage } from "./store";
import { pickBestVoice } from "./voices";

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      audioContext = new Ctor();
    } catch {
      return null;
    }
  }
  return audioContext;
}

/** Call from a user gesture so later sounds are allowed by autoplay policies. */
export function unlockAudio(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
}

function soundOn(): boolean {
  const state = useSettingsStore.getState();
  return state.soundEnabled && !state.teacherMode;
}

function voiceOn(): boolean {
  const state = useSettingsStore.getState();
  return state.soundEnabled && state.voiceEnabled && !state.teacherMode;
}

function tone(frequency: number, startOffset: number, duration: number, type: OscillatorType = "sine", volume = 0.07): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  const start = ctx.currentTime + startOffset;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

export function playTap(): void {
  if (!soundOn()) return;
  tone(620, 0, 0.06, "sine", 0.035);
}

export function playCorrect(): void {
  if (!soundOn()) return;
  tone(523.25, 0, 0.14, "sine", 0.07);
  tone(659.25, 0.09, 0.16, "sine", 0.07);
  tone(783.99, 0.18, 0.26, "sine", 0.08);
}

export function playWrong(): void {
  if (!soundOn()) return;
  tone(220, 0, 0.16, "triangle", 0.055);
  tone(164.81, 0.13, 0.24, "triangle", 0.055);
}

/** Soft tick as each step of an animated solution appears. */
export function playStep(): void {
  if (!soundOn()) return;
  tone(740, 0, 0.045, "sine", 0.022);
}

export function playComplete(): void {
  if (!soundOn()) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((note, index) => tone(note, index * 0.11, 0.32, "sine", 0.08));
  tone(1318.51, 0.48, 0.5, "sine", 0.065);
}

let voicesWarmed = false;

/** Some browsers only populate getVoices() after the first call or voiceschanged. */
function warmSpeech(): void {
  if (voicesWarmed || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  voicesWarmed = true;
  try {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", () => {
      window.speechSynthesis.getVoices();
    });
  } catch {
    // Voice is optional.
  }
}

export function getSystemVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  warmSpeech();
  try {
    return window.speechSynthesis.getVoices();
  } catch {
    return [];
  }
}

if (typeof window !== "undefined") warmSpeech();

function currentLanguage(override?: NarrationLanguage): NarrationLanguage {
  return override ?? useSettingsStore.getState().narrationLanguage;
}

function pickVoice(language: NarrationLanguage, preferredURI?: string | null): SpeechSynthesisVoice | null {
  const preferred = preferredURI === undefined ? useSettingsStore.getState().voiceURI : preferredURI;
  return pickBestVoice(getSystemVoices(), language, preferred);
}

function configureUtterance(
  utterance: SpeechSynthesisUtterance,
  language: NarrationLanguage,
  voice: SpeechSynthesisVoice | null,
  rate: number,
): void {
  utterance.lang = voice?.lang || (language === "hinglish" ? "hi-IN" : "en-IN");
  utterance.rate = rate;
  utterance.pitch = 1.05;
  utterance.volume = 0.9;
  if (voice) utterance.voice = voice;
}

/** Plays a short sample in the chosen voice; used by the Voice settings dialog. */
export function previewVoice(language: NarrationLanguage, voiceURI: string | null): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  warmSpeech();
  try {
    window.speechSynthesis.cancel();
    const sample =
      language === "hinglish"
        ? "Namaste! Main Volt hoon. Chalo physics ek-ek idea me samajhte hain."
        : "Hi! I'm Volt. Let's learn physics one idea at a time.";
    const utterance = new SpeechSynthesisUtterance(sample);
    configureUtterance(utterance, language, pickVoice(language, voiceURI), language === "hinglish" ? 0.95 : 1);
    window.speechSynthesis.speak(utterance);
  } catch {
    // Voice is optional; ignore unsupported browsers.
  }
}

export function speak(text: string, languageOverride?: NarrationLanguage): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  if (!voiceOn()) return;
  const trimmed = text.trim();
  if (!trimmed) return;
  const language = currentLanguage(languageOverride);
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(trimmed);
    configureUtterance(utterance, language, pickVoice(language), language === "hinglish" ? 0.95 : 1);
    window.speechSynthesis.speak(utterance);
  } catch {
    // Voice is optional; ignore unsupported browsers.
  }
}

function splitForSpeech(text: string): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const sentences = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [clean];
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    const piece = sentence.trim();
    if (!piece) continue;
    if (current && (current + " " + piece).length > 220) {
      chunks.push(current);
      current = piece;
    } else {
      current = current ? `${current} ${piece}` : piece;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

/**
 * Reads several long paragraphs aloud without cutting them off, splitting long
 * text into sentence-sized utterances so mobile browsers keep speaking.
 */
export function speakLong(paragraphs: string[], languageOverride?: NarrationLanguage): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  if (!voiceOn()) return;
  const chunks = paragraphs.flatMap(splitForSpeech);
  if (chunks.length === 0) return;
  const language = currentLanguage(languageOverride);
  try {
    window.speechSynthesis.cancel();
    const voice = pickVoice(language);
    chunks.forEach((chunk) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      configureUtterance(utterance, language, voice, language === "hinglish" ? 0.93 : 0.98);
      window.speechSynthesis.speak(utterance);
    });
  } catch {
    // Voice is optional; ignore unsupported browsers.
  }
}

export function stopSpeaking(): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}
