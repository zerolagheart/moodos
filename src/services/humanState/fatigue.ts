import { clamp, remap } from './smoothing';

interface ComputeFatigueParams {
  /** Blinks per minute over the rolling window */
  blinkRate: number;
  /** This session's own rolling-average EAR — the "normal, alert" baseline for this person/lighting */
  avgEarBaseline: number;
  /** Current smoothed EAR */
  currentEar: number;
}

// A typical alert adult blink rate is roughly 15-20/min; sustained rates
// well above that are a commonly-cited (though not diagnostic) fatigue
// signal. These thresholds are heuristic, not clinical.
const BLINK_RATE_NORMAL = 17;
const BLINK_RATE_ELEVATED = 35;

/**
 * Fatigue combines two independent signals so a single noisy one can't
 * dominate: blink rate elevated above this session's own baseline, and
 * eyes sitting measurably more closed than they have been (drooping)
 * relative to that same baseline — rather than a fixed EAR threshold,
 * since resting eye-openness varies a lot by person and camera angle.
 */
export function computeFatigue({ blinkRate, avgEarBaseline, currentEar }: ComputeFatigueParams): number {
  const blinkFatigue = remap(blinkRate, BLINK_RATE_NORMAL, BLINK_RATE_ELEVATED, 0, 1);

  const droopFatigue =
    avgEarBaseline > 0
      ? remap(avgEarBaseline - currentEar, 0, avgEarBaseline * 0.35, 0, 1)
      : 0;

  return clamp(blinkFatigue * 0.55 + droopFatigue * 0.45);
}
