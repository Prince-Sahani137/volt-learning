import { describe, expect, it } from "vitest";
import { isRoboticVoice, pickBestVoice, sortVoices, voiceOptionLabel, voiceScore } from "./voices";

const voice = (overrides: Partial<{ name: string; lang: string; localService: boolean; voiceURI: string; default: boolean }> = {}) => ({
  name: "Voice",
  lang: "en-US",
  localService: false,
  voiceURI: "voice-uri",
  default: false,
  ...overrides,
});

describe("voice ranking", () => {
  it("prefers a natural Indian voice over a robotic system voice", () => {
    const espeak = voice({ name: "espeak-ng English", lang: "en-IN", localService: true, voiceURI: "espeak" });
    const natural = voice({ name: "Microsoft Neerja Online (Natural)", lang: "en-IN", voiceURI: "neerja" });
    expect(voiceScore(natural, "en")).toBeGreaterThan(voiceScore(espeak, "en"));
    expect(sortVoices([espeak, natural], "en")[0]?.voiceURI).toBe("neerja");
  });

  it("picks Hindi natural voice for Hinglish and Indian English for English", () => {
    const voices = [
      voice({ name: "Google US English", lang: "en-US", voiceURI: "us" }),
      voice({ name: "Google हिन्दी", lang: "hi-IN", voiceURI: "hi" }),
      voice({ name: "Microsoft Neerja Online (Natural)", lang: "en-IN", voiceURI: "en-in" }),
      voice({ name: "Microsoft Swara Online (Natural)", lang: "hi-IN", voiceURI: "hi-in" }),
    ];
    expect(["hi-in", "hi"]).toContain(pickBestVoice(voices, "hinglish")?.voiceURI);
    expect(pickBestVoice(voices, "en")?.voiceURI).toBe("en-in");
  });

  it("honours an explicit voice choice and falls back when it disappears", () => {
    const voices = [
      voice({ name: "Google हिन्दी", lang: "hi-IN", voiceURI: "hi" }),
      voice({ name: "Google US English", lang: "en-US", voiceURI: "us" }),
    ];
    expect(pickBestVoice(voices, "hinglish", "us")?.voiceURI).toBe("us");
    expect(pickBestVoice(voices, "hinglish", "missing")?.voiceURI).toBe("hi");
  });

  it("returns null with no voices", () => {
    expect(pickBestVoice([], "en")).toBeNull();
  });

  it("labels natural, basic and online voices", () => {
    expect(voiceOptionLabel(voice({ name: "Swara", lang: "hi-IN", localService: false }))).toContain("online");
    expect(voiceOptionLabel(voice({ name: "espeak-ng", lang: "en-IN", localService: true }))).toContain("basic");
    expect(voiceOptionLabel(voice({ name: "Google हिन्दी", lang: "hi-IN" }))).toContain("natural");
    expect(isRoboticVoice(voice({ name: "eSpeak NG" }))).toBe(true);
  });
});
