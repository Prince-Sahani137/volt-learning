/** Physics helpers for electromagnetic waves and the electromagnetic spectrum. */

export const SPEED_OF_LIGHT = 3.0e8;
/** hc in eV·nm (school approximation). */
export const PLANCK_EV_NM = 1240;
export const EPSILON0 = 8.854e-12;

export type SpectrumBandId = "radio" | "microwave" | "infrared" | "visible" | "ultraviolet" | "xray" | "gamma";

export interface SpectrumBand {
  id: SpectrumBandId;
  label: string;
  /** Long-wavelength bound in metres. */
  maxM: number;
  /** Short-wavelength bound in metres. */
  minM: number;
  color: string;
  uses: string;
}

export const SPECTRUM_BANDS: SpectrumBand[] = [
  { id: "radio", label: "Radio", maxM: 1e4, minM: 0.3, color: "#9aa5c4", uses: "Broadcasting, mobile phones" },
  { id: "microwave", label: "Microwave", maxM: 0.3, minM: 1e-3, color: "#7ea6e0", uses: "Radar, microwave ovens, satellites" },
  { id: "infrared", label: "Infrared", maxM: 1e-3, minM: 7e-7, color: "#f08a5d", uses: "Remote controls, thermal imaging" },
  { id: "visible", label: "Visible", maxM: 7e-7, minM: 4e-7, color: "#5ed6a4", uses: "Vision, photosynthesis, photography" },
  { id: "ultraviolet", label: "Ultraviolet", maxM: 4e-7, minM: 1e-8, color: "#a78bfa", uses: "Sterilisation, vitamin D, sunburn" },
  { id: "xray", label: "X-rays", maxM: 1e-8, minM: 1e-11, color: "#38bdf8", uses: "Medical imaging, crystal diffraction" },
  { id: "gamma", label: "Gamma", maxM: 1e-11, minM: 1e-12, color: "#f472b6", uses: "Cancer therapy, sterilising" },
];

export function frequencyHz(wavelengthM: number): number {
  return SPEED_OF_LIGHT / wavelengthM;
}

export function wavelengthM(freqHz: number): number {
  return SPEED_OF_LIGHT / freqHz;
}

/** Magnetic field amplitude in microtesla from electric field amplitude in V/m. */
export function magneticAmplitudeMicroTesla(electricAmplitude: number): number {
  return (electricAmplitude / SPEED_OF_LIGHT) * 1e6;
}

/** Electric field amplitude in V/m from magnetic field amplitude in microtesla. */
export function electricAmplitudeFromMicroTesla(magneticMicroTesla: number): number {
  return magneticMicroTesla * 1e-6 * SPEED_OF_LIGHT;
}

/** Average intensity in W/m² of a plane wave with electric field amplitude E0 (V/m). */
export function intensityWPerM2(electricAmplitude: number): number {
  return 0.5 * EPSILON0 * SPEED_OF_LIGHT * electricAmplitude ** 2;
}

/** Photon energy in eV from wavelength in metres (using hc = 1240 eV nm). */
export function photonEnergyEv(wavelength: number): number {
  return PLANCK_EV_NM / (wavelength * 1e9);
}

export function bandForWavelength(wavelength: number): SpectrumBand {
  if (wavelength >= 0.3) return SPECTRUM_BANDS[0]!;
  if (wavelength > 1e-3) return SPECTRUM_BANDS[1]!;
  if (wavelength > 7e-7) return SPECTRUM_BANDS[2]!;
  if (wavelength >= 4e-7) return SPECTRUM_BANDS[3]!;
  if (wavelength > 1e-8) return SPECTRUM_BANDS[4]!;
  if (wavelength > 1e-11) return SPECTRUM_BANDS[5]!;
  return SPECTRUM_BANDS[6]!;
}

/** Position (0-1) of a wavelength on the equal-width 7-band spectrum strip. */
export function spectrumPosition(wavelength: number): number {
  const band = bandForWavelength(wavelength);
  const index = SPECTRUM_BANDS.findIndex((item) => item.id === band.id);
  const upper = Math.log10(band.maxM);
  const lower = Math.log10(band.minM);
  const logValue = Math.min(upper, Math.max(lower, Math.log10(wavelength)));
  const fraction = (upper - logValue) / (upper - lower);
  return (index + Math.min(1, Math.max(0, fraction))) / SPECTRUM_BANDS.length;
}
