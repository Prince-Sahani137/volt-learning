import type { NarrationLanguage } from "./store";

/** Minimal shape shared by browser `SpeechSynthesisVoice` and test doubles. */
export interface VoiceLike {
  name: string;
  lang: string;
  localService: boolean;
  voiceURI: string;
  default: boolean;
}

const NATURAL_RE = /natural|neural|online|premium|enhanced|google|microsoft|siri|samantha|swara|neerja|heera|kalpana|hemant/i;
const ROBOTIC_RE = /espeak|festival|mbrola|flite|pico|compact|robotic/i;

export function isRoboticVoice(voice: VoiceLike | null | undefined): boolean {
  return Boolean(voice && ROBOTIC_RE.test(voice.name));
}

export function isNaturalVoice(voice: VoiceLike | null | undefined): boolean {
  return Boolean(voice && NATURAL_RE.test(voice.name));
}

function languageScore(lang: string, language: NarrationLanguage): number {
  const l = lang.toLowerCase();
  if (language === "hinglish") {
    if (l === "hi-in") return 60;
    if (l.startsWith("hi")) return 50;
    if (l === "en-in") return 45;
    if (l === "en-gb") return 25;
    if (l.startsWith("en")) return 20;
    return 0;
  }
  if (l === "en-in") return 60;
  if (l === "en-gb" || l === "en-us") return 45;
  if (l.startsWith("en")) return 35;
  if (l === "hi-in") return 20;
  return 0;
}

/** Higher is better. Neural/online voices beat eSpeak-style system voices. */
export function voiceScore(voice: VoiceLike, language: NarrationLanguage): number {
  let score = languageScore(voice.lang, language);
  if (isNaturalVoice(voice)) score += 100;
  if (isRoboticVoice(voice)) score -= 120;
  if (voice.default) score += 3;
  if (voice.localService) score += 1;
  return score;
}

export function sortVoices<T extends VoiceLike>(voices: T[], language: NarrationLanguage): T[] {
  return [...voices].sort((a, b) => {
    const diff = voiceScore(b, language) - voiceScore(a, language);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name);
  });
}

/**
 * Picks the user's chosen voice when it is still installed, otherwise the
 * highest-scoring voice for the narration language.
 */
export function pickBestVoice<T extends VoiceLike>(
  voices: T[],
  language: NarrationLanguage,
  preferredURI?: string | null,
): T | null {
  if (voices.length === 0) return null;
  if (preferredURI) {
    const preferred = voices.find((voice) => voice.voiceURI === preferredURI);
    if (preferred) return preferred;
  }
  const sorted = sortVoices(voices, language);
  const best = sorted[0] ?? null;
  // If nothing matches the language at all, still use the browser default.
  return best && voiceScore(best, language) > 0 ? best : (best ?? null);
}

export function voiceOptionLabel(voice: VoiceLike): string {
  const parts = [voice.name, voice.lang];
  if (!voice.localService) parts.push("online");
  if (isNaturalVoice(voice)) parts.push("natural");
  else if (isRoboticVoice(voice)) parts.push("basic");
  return parts.join(" · ");
}
