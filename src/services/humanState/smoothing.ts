/**
 * Simple exponential moving average smoother. Used on every noisy
 * per-frame metric (EAR, MAR, yaw/pitch/roll, focus, fatigue) before it's
 * either surfaced to the UI or used to trigger discrete state changes
 * (blinks, activity messages) — raw per-frame landmark geometry is jittery
 * enough that unsmoothed values would flicker distractingly.
 */
export class ExponentialSmoother {
  private value: number | null = null;

  /** @param alpha Weight given to each new sample, 0-1. Higher = more responsive, lower = smoother. */
  constructor(private readonly alpha: number) {}

  next(sample: number): number {
    this.value = this.value === null ? sample : this.alpha * sample + (1 - this.alpha) * this.value;
    return this.value;
  }

  get current(): number {
    return this.value ?? 0;
  }

  reset(): void {
    this.value = null;
  }
}

/** Clamp a number into [min, max]. */
export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

/** Linear remap of value from [inMin,inMax] to [outMin,outMax], clamped to the output range. */
export function remap(
  value: number,
  inMin: number,
  inMax: number,
  outMin = 0,
  outMax = 1
): number {
  if (inMax === inMin) return outMin;
  const t = clamp((value - inMin) / (inMax - inMin), 0, 1);
  return outMin + t * (outMax - outMin);
}
