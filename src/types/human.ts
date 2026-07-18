/**
 * Core type definitions for MoodOS's Human State Engine.
 * These types are shared by the Zustand stores, the MediaPipe-driven
 * services (blink/gaze/pose/emotion detectors), and every UI component
 * that renders live metrics. Keeping them centralized means the engine
 * (Stage 3) can be built against the exact same contracts the UI (Stage 1-2)
 * already renders against.
 */

/** Head orientation in degrees, derived from face landmark geometry. */
export interface HeadPose {
  yaw: number;
  pitch: number;
  roll: number;
}

/** Discrete emotion classes surfaced by the emotion heuristic/model. */
export type EmotionLabel =
  | 'neutral'
  | 'happy'
  | 'focused'
  | 'tired'
  | 'stressed'
  | 'surprised'
  | 'confused';

export interface EmotionState {
  label: EmotionLabel;
  /** 0-1 confidence for the dominant label */
  confidence: number;
  /** Secondary distribution, for charting/timeline use */
  distribution: Partial<Record<EmotionLabel, number>>;
}

/** A single point-in-time snapshot of every derived metric. */
export interface HumanStateSnapshot {
  timestamp: number;
  faceDetected: boolean;
  faceConfidence: number;

  // Eye / blink metrics
  earLeft: number;
  earRight: number;
  blinkRate: number; // blinks per minute, rolling window
  isBlinking: boolean;

  // Mouth metrics
  mar: number;
  isSpeaking: boolean;

  // Orientation
  headPose: HeadPose;

  // Derived composite scores, all normalized 0-1
  eyeContact: number;
  attention: number;
  focus: number;
  fatigue: number;

  emotion: EmotionState;
}

/** A lighter-weight record kept in rolling history for charts/timelines. */
export interface HumanStateHistoryPoint {
  timestamp: number;
  focus: number;
  fatigue: number;
  blinkRate: number;
  attention: number;
  emotion: EmotionLabel;
}

/** AI activity feed entry — contextual observations surfaced to the user. */
export interface AIActivityEntry {
  id: string;
  timestamp: number;
  message: string;
  tone: 'info' | 'warning' | 'positive';
}

export type SensitivityLevel = 'low' | 'medium' | 'high';

export type CameraStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'error';

/**
 * Lightweight, per-frame-safe stats surfaced by FaceTracker/FaceCanvas
 * (Stage 2). Deliberately excludes anything derived (focus/fatigue/
 * emotion) — those require the full Human State Engine (Stage 3) and
 * belong in HumanStateSnapshot instead. This type only describes "is
 * MediaPipe seeing a face, and how fast."
 */
export interface FaceTrackerStats {
  faceDetected: boolean;
  landmarkCount: number;
  fps: number;
}

/**
 * A completed session's reduced summary — this is what gets persisted to
 * sessionHistoryStore for cross-session analytics (Fatigue Trend, Emotion
 * History, Weekly/Monthly Statistics). Raw per-frame history lives only
 * in humanStateStore for the current/most recent session.
 */
export interface SessionRecord {
  id: string;
  startedAt: number;
  endedAt: number;
  durationMs: number;
  avgFocus: number;
  avgFatigue: number;
  avgAttention: number;
  avgBlinkRate: number;
  dominantEmotion: EmotionLabel;
  emotionCounts: Partial<Record<EmotionLabel, number>>;
  sampleCount: number;
}
