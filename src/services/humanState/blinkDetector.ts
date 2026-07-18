/**
 * Stateful blink detector using EAR hysteresis: a blink is only counted
 * once the eye has fully closed (EAR below closeThreshold) and then
 * fully reopened (EAR above openThreshold). Using two different
 * thresholds (rather than one) avoids double-counting a single blink
 * when the smoothed EAR hovers right at the boundary.
 */
export class BlinkDetector {
  private isEyeClosed = false;
  private blinkTimestamps: number[] = [];

  constructor(
    private readonly closeThreshold = 0.19,
    private readonly openThreshold = 0.23
  ) {}

  /** Feed a new smoothed EAR sample; returns true exactly on the frame a blink completes. */
  update(ear: number, timestampMs: number): boolean {
    let blinked = false;

    if (!this.isEyeClosed && ear < this.closeThreshold) {
      this.isEyeClosed = true;
    } else if (this.isEyeClosed && ear > this.openThreshold) {
      this.isEyeClosed = false;
      this.blinkTimestamps.push(timestampMs);
      blinked = true;
    }

    const cutoff = timestampMs - 60_000;
    while (this.blinkTimestamps.length && this.blinkTimestamps[0] < cutoff) {
      this.blinkTimestamps.shift();
    }

    return blinked;
  }

  get isClosed(): boolean {
    return this.isEyeClosed;
  }

  /**
   * Blinks per minute, extrapolated from however much of the rolling
   * 60s window has actually elapsed — otherwise a session's first few
   * seconds would read as an artificially low rate.
   */
  blinkRate(sessionDurationMs: number): number {
    const windowMs = Math.min(60_000, Math.max(sessionDurationMs, 1000));
    return (this.blinkTimestamps.length / windowMs) * 60_000;
  }

  reset(): void {
    this.isEyeClosed = false;
    this.blinkTimestamps = [];
  }
}
