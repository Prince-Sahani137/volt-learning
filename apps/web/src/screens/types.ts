import type { VoltMood } from "@/components/Volt";
import type { Reward, SolveOutcome } from "@/lib/store";

export interface ScreenActions {
  onSolved: (outcome: SolveOutcome) => Reward;
  onNext: () => void;
  setMood: (mood: VoltMood) => void;
}
