import type { SensitivityLevel } from '@/types/human';

export interface SensitivityProfile {
  /** Focus score above which a continuous "focused" streak is tracked */
  focusStreakThreshold: number;
  /** Fatigue score above which the fatigue warning fires */
  fatigueThreshold: number;
  /** Attention score below which the distraction timer starts */
  distractionThreshold: number;
  /** How long low attention must sustain before the distraction warning fires */
  distractionSustainMs: number;
  /** Minimum emotion-label confidence required before a passive expression note fires */
  emotionConfidenceThreshold: number;
}

/**
 * Maps the user-facing AI Sensitivity setting to concrete engine
 * thresholds. "High" notices things sooner and with less confidence
 * required (more messages, faster); "Low" waits for stronger, more
 * sustained signals before saying anything.
 */
export const SENSITIVITY_PROFILES: Record<SensitivityLevel, SensitivityProfile> = {
  low: {
    focusStreakThreshold: 0.75,
    fatigueThreshold: 0.72,
    distractionThreshold: 0.2,
    distractionSustainMs: 14_000,
    emotionConfidenceThreshold: 0.65,
  },
  medium: {
    focusStreakThreshold: 0.65,
    fatigueThreshold: 0.62,
    distractionThreshold: 0.3,
    distractionSustainMs: 8_000,
    emotionConfidenceThreshold: 0.5,
  },
  high: {
    focusStreakThreshold: 0.55,
    fatigueThreshold: 0.5,
    distractionThreshold: 0.4,
    distractionSustainMs: 4_000,
    emotionConfidenceThreshold: 0.35,
  },
};
