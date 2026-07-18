interface TimestampedSample {
  timestamp: number;
  value: number;
}

/**
 * Fixed-duration rolling window of timestamped samples. Used wherever the
 * engine needs a trend over the last N seconds rather than a single
 * instant — e.g. the EAR baseline fatigue compares against, and the
 * yaw/pitch spread that head-pose "stability" is derived from.
 */
export class RollingWindow {
  private samples: TimestampedSample[] = [];

  constructor(
    private readonly windowMs: number,
    private readonly maxSamples = 600
  ) {}

  push(value: number, timestamp: number): void {
    this.samples.push({ timestamp, value });
    const cutoff = timestamp - this.windowMs;
    while (this.samples.length && this.samples[0].timestamp < cutoff) {
      this.samples.shift();
    }
    if (this.samples.length > this.maxSamples) {
      this.samples.shift();
    }
  }

  get average(): number {
    if (!this.samples.length) return 0;
    return this.samples.reduce((sum, s) => sum + s.value, 0) / this.samples.length;
  }

  get variance(): number {
    if (this.samples.length < 2) return 0;
    const avg = this.average;
    return this.samples.reduce((sum, s) => sum + (s.value - avg) ** 2, 0) / this.samples.length;
  }

  get stdDev(): number {
    return Math.sqrt(this.variance);
  }

  get count(): number {
    return this.samples.length;
  }

  reset(): void {
    this.samples = [];
  }
}
