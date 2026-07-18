import type { NormalizedLandmark } from '@mediapipe/tasks-vision';

// Standard 6-point eye landmark sets used for Eye Aspect Ratio, following
// the classic Soukupová & Čech formulation. Indices are MediaPipe's own
// Face Mesh topology (Face Landmarker keeps the same 0-467 indices and
// only appends iris points 468-477), and are consistent with the
// FaceLandmarker.FACE_LANDMARKS_LEFT_EYE / RIGHT_EYE connection sets used
// for drawing in Stage 2. Order per eye: [outer corner, top-outer,
// top-inner, inner corner, bottom-inner, bottom-outer].
export const LEFT_EYE_EAR_POINTS = [362, 385, 387, 263, 373, 380] as const;
export const RIGHT_EYE_EAR_POINTS = [33, 160, 158, 133, 153, 144] as const;

// Mouth points for Mouth Aspect Ratio: inner-lip vertical gap over
// mouth-corner width.
export const MOUTH_MAR_POINTS = { top: 13, bottom: 14, left: 61, right: 291 } as const;

function distance(a: NormalizedLandmark, b: NormalizedLandmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y, (a.z ?? 0) - (b.z ?? 0));
}

function eyeAspectRatio(landmarks: NormalizedLandmark[], points: readonly number[]): number {
  const [p1, p2, p3, p4, p5, p6] = points.map((i) => landmarks[i]);
  const vertical = distance(p2, p6) + distance(p3, p5);
  const horizontal = distance(p1, p4) * 2;
  return horizontal > 0 ? vertical / horizontal : 0;
}

/** Eye Aspect Ratio for both eyes — drops sharply toward 0 as an eye closes. */
export function computeEAR(landmarks: NormalizedLandmark[]): { left: number; right: number } {
  return {
    left: eyeAspectRatio(landmarks, LEFT_EYE_EAR_POINTS),
    right: eyeAspectRatio(landmarks, RIGHT_EYE_EAR_POINTS),
  };
}

/** Mouth Aspect Ratio — rises as the mouth opens, used as a speaking proxy. */
export function computeMAR(landmarks: NormalizedLandmark[]): number {
  const { top, bottom, left, right } = MOUTH_MAR_POINTS;
  const vertical = distance(landmarks[top], landmarks[bottom]);
  const horizontal = distance(landmarks[left], landmarks[right]);
  return horizontal > 0 ? vertical / horizontal : 0;
}
