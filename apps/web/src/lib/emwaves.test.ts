import { describe, expect, it } from "vitest";
import {
  SPECTRUM_BANDS,
  bandForWavelength,
  electricAmplitudeFromMicroTesla,
  frequencyHz,
  intensityWPerM2,
  magneticAmplitudeMicroTesla,
  photonEnergyEv,
  spectrumPosition,
  wavelengthM,
} from "./emwaves";

describe("electromagnetic wave relations", () => {
  it("links wavelength and frequency through c", () => {
    expect(wavelengthM(100e6)).toBeCloseTo(3, 9);
    expect(wavelengthM(2.45e9)).toBeCloseTo(0.12245, 5);
    expect(frequencyHz(600e-9)).toBeCloseTo(5e14, 9);
  });

  it("links E0 and B0 through c", () => {
    expect(magneticAmplitudeMicroTesla(600)).toBeCloseTo(2, 9);
    expect(magneticAmplitudeMicroTesla(30)).toBeCloseTo(0.1, 9);
    expect(electricAmplitudeFromMicroTesla(2)).toBeCloseTo(600, 9);
  });

  it("computes intensity and photon energy", () => {
    expect(intensityWPerM2(600)).toBeGreaterThan(400);
    expect(photonEnergyEv(620e-9)).toBeCloseTo(2, 2);
  });
});

describe("electromagnetic spectrum", () => {
  it("places common wavelengths in the right band", () => {
    expect(bandForWavelength(500).id).toBe("radio");
    expect(bandForWavelength(0.3).id).toBe("radio");
    expect(bandForWavelength(0.05).id).toBe("microwave");
    expect(bandForWavelength(0.122).id).toBe("microwave");
    expect(bandForWavelength(1e-5).id).toBe("infrared");
    expect(bandForWavelength(550e-9).id).toBe("visible");
    expect(bandForWavelength(300e-9).id).toBe("ultraviolet");
    expect(bandForWavelength(1e-10).id).toBe("xray");
    expect(bandForWavelength(1e-12).id).toBe("gamma");
  });

  it("maps wavelengths to a monotonic position along the strip", () => {
    expect(spectrumPosition(1e4)).toBeCloseTo(0, 9);
    expect(spectrumPosition(1e-12)).toBeCloseTo(1, 9);
    const radio = spectrumPosition(1);
    const visible = spectrumPosition(550e-9);
    const gamma = spectrumPosition(1e-12);
    expect(radio).toBeLessThan(visible);
    expect(visible).toBeLessThan(gamma);
    expect(SPECTRUM_BANDS).toHaveLength(7);
  });
});
