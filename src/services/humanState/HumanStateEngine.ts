import type { NormalizedLandmark, Category } from '@mediapipe/tasks-vision';
import type { HumanStateSnapshot } from '@/types/human';
import { computeEAR, computeMAR } from './metrics';
import { computeHeadPose } from './headPose';
import { computeEyeContact } from './eyeContact';
import { computeFocus } from './focus';
import { computeFatigue } from './fatigue';
import { computeEmotion } from './emotion';
import { BlinkDetector } from './blinkDetector';
import { ExponentialSmoother, clamp, remap } from './smoothing';
import { RollingWindow } from './history';

const MAR_SPEAKING_THRESHOLD = 0.35;
const FOCUSED_LABEL_THRESHOLD = 0.72;

/**
 * Stateful per-session engine that turns raw MediaPipe output into a
 * HumanStateSnapshot. Holds all the frame-to-frame state (EMA smoothers,
 * blink counters, rolling windows for EAR baseline and pose variance) so
 * the pure functions in metrics/headPose/focus/fatigue/emotion can stay
 * stateless and independently testable.
 *
 * One instance is meant to live for the duration of a tracking session —
 * call reset() when a session restarts so smoothers/windows don't carry
 * stale state (e.g. an EAR baseline from a previous, differently-lit
 * session) into the new one.
 */
export class HumanStateEngine {
  private earSmoother = new ExponentialSmoother(0.4);
  private marSmoother = new ExponentialSmoother(0.5);
  private yawSmoother = new ExponentialSmoother(0.3);
  private pitchSmoother = new ExponentialSmoother(0.3);
  private rollSmoother = new ExponentialSmoother(0.3);
  private focusSmoother = new ExponentialSmoother(0.15);
  private fatigueSmoother = new ExponentialSmoother(0.1);

  private blinkDetector = new BlinkDetector();
  private earBaseline = new RollingWindow(60_000);
  private yawWindow = new RollingWindow(5_000);
  private pitchWindow = new RollingWindow(5_000);

  private sessionStart: number | null = null;

  /**
   * Processes one frame of raw landmarks/blendshapes into a snapshot.
   * Always returns a snapshot (never null) — when no face is present,
   * faceDetected is false and derived scores fall back to their last
   * smoothed value or zero, so history/charts still get a data point
   * rather than a gap.
   */
  process(
    landmarks: NormalizedLandmark[] | null,
    blendshapes: Category[] | null,
    timestampMs: number
  ): HumanStateSnapshot {
    if (this.sessionStart === null) this.sessionStart = timestampMs;
    const sessionDurationMs = timestampMs - this.sessionStart;

    if (!landmarks || landmarks.length === 0) {
      return {
        timestamp: timestampMs,
        faceDetected: false,
        faceConfidence: 0,
        earLeft: 0,
        earRight: 0,
        blinkRate: this.blinkDetector.blinkRate(sessionDurationMs),
        isBlinking: false,
        mar: 0,
        isSpeaking: false,
        headPose: { yaw: 0, pitch: 0, roll: 0 },
        eyeContact: 0,
        attention: 0,
        focus: this.focusSmoother.current,
        fatigue: this.fatigueSmoother.current,
        emotion: { label: 'neutral', confidence: 0, distribution: {} },
      };
    }

    const { left, right } = computeEAR(landmarks);
    const earRaw = (left + right) / 2;
    const ear = this.earSmoother.next(earRaw);
    this.earBaseline.push(ear, timestampMs);

    const marRaw = computeMAR(landmarks);
    const mar = this.marSmoother.next(marRaw);
    const isSpeaking = mar > MAR_SPEAKING_THRESHOLD;

    const justBlinked = this.blinkDetector.update(ear, timestampMs);
    const isBlinking = justBlinked || this.blinkDetector.isClosed;
    const blinkRate = this.blinkDetector.blinkRate(sessionDurationMs);

    const rawPose = computeHeadPose(landmarks);
    const yaw = this.yawSmoother.next(rawPose.yaw);
    const pitch = this.pitchSmoother.next(rawPose.pitch);
    const roll = this.rollSmoother.next(rawPose.roll);
    this.yawWindow.push(yaw, timestampMs);
    this.pitchWindow.push(pitch, timestampMs);

    const eyeContact = computeEyeContact(yaw, pitch);
    // Attention mirrors the instantaneous eye-contact read; focus (below)
    // is the slower, smoothed, stability-weighted trend derived from it.
    const attention = eyeContact;

    const poseSpread = this.yawWindow.stdDev + this.pitchWindow.stdDev;
    const headPoseStability = clamp(remap(poseSpread, 0, 12, 1, 0));

    const focusRaw = computeFocus({ eyeContact, headPoseStability, isSpeaking });
    const focus = this.focusSmoother.next(focusRaw);

    const fatigueRaw = computeFatigue({
      blinkRate,
      avgEarBaseline: this.earBaseline.average,
      currentEar: ear,
    });
    const fatigue = this.fatigueSmoother.next(fatigueRaw);

    let emotion = blendshapes
      ? computeEmotion(blendshapes)
      : { label: 'neutral' as const, confidence: 0, distribution: {} };

    // Layer a 'focused' label on top of a neutral-leaning expression when
    // sustained focus is high — blendshapes alone have no reliable signal
    // for "paying attention," so this borrows from the geometry-based score.
    if (emotion.label === 'neutral' && focus > FOCUSED_LABEL_THRESHOLD) {
      emotion = { ...emotion, label: 'focused' };
    }

    return {
      timestamp: timestampMs,
      faceDetected: true,
      // MediaPipe's Face Landmarker doesn't expose a per-face detection
      // confidence score the way some detectors do; this is a simple
      // presence flag rather than a calibrated probability.
      faceConfidence: 1,
      earLeft: left,
      earRight: right,
      blinkRate,
      isBlinking,
      mar,
      isSpeaking,
      headPose: { yaw, pitch, roll },
      eyeContact,
      attention,
      focus,
      fatigue,
      emotion,
    };
  }

  reset(): void {
    this.earSmoother.reset();
    this.marSmoother.reset();
    this.yawSmoother.reset();
    this.pitchSmoother.reset();
    this.rollSmoother.reset();
    this.focusSmoother.reset();
    this.fatigueSmoother.reset();
    this.blinkDetector.reset();
    this.earBaseline.reset();
    this.yawWindow.reset();
    this.pitchWindow.reset();
    this.sessionStart = null;
  }
}
