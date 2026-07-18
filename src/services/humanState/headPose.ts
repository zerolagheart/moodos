import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import type { HeadPose } from '@/types/human';
import { clamp } from './smoothing';

// Same shared Face Mesh / Face Landmarker topology as metrics.ts.
const NOSE_TIP = 1;
const FOREHEAD = 10;
const CHIN = 152;
const FACE_EDGE_A = 234;
const FACE_EDGE_B = 454;
const EYE_OUTER_A = 33;
const EYE_OUTER_B = 263;

const MAX_YAW_DEG = 45;
const MAX_PITCH_DEG = 35;

/**
 * Lightweight 2D-landmark head pose heuristic — deliberately NOT a full 3D
 * solvePnP estimate. It approximates yaw/pitch from how far the nose tip
 * sits from the midline of the face's own bounding landmarks, and roll
 * from the tilt of the eye line.
 *
 * Why not use MediaPipe's `facialTransformationMatrixes` (already enabled
 * in the service config) instead? That would give a proper 3D pose, but
 * decoding it correctly requires knowing the exact row/column-major and
 * axis-sign convention MediaPipe uses for that matrix — getting it wrong
 * produces a result that *looks* plausible (a number in roughly the right
 * range) while actually being subtly incorrect (e.g. yaw and pitch
 * swapped, or inverted sign), which is worse than an honestly-approximate
 * heuristic. This 2D approach is simple enough to verify by inspection:
 * turn your head right, yaw increases; look down, pitch increases; tilt
 * your head, roll changes — and its accuracy is easy to sanity-check
 * visually against the FaceCanvas overlay.
 *
 * It reads noisier at extreme angles than a calibrated 3D solver would.
 * If MoodOS later needs precision pose (e.g. driving a 3D avatar), revisit
 * this using `facialTransformationMatrixes` once that convention has been
 * confirmed against MediaPipe's current documentation.
 */
export function computeHeadPose(landmarks: NormalizedLandmark[]): HeadPose {
  const nose = landmarks[NOSE_TIP];
  const forehead = landmarks[FOREHEAD];
  const chin = landmarks[CHIN];
  const edgeA = landmarks[FACE_EDGE_A];
  const edgeB = landmarks[FACE_EDGE_B];
  const eyeA = landmarks[EYE_OUTER_A];
  const eyeB = landmarks[EYE_OUTER_B];

  const faceWidth = Math.hypot(edgeB.x - edgeA.x, edgeB.y - edgeA.y) || 1;
  const faceHeight = Math.hypot(forehead.x - chin.x, forehead.y - chin.y) || 1;

  const midX = (edgeA.x + edgeB.x) / 2;
  const midY = (forehead.y + chin.y) / 2;

  const yawRatio = clamp((nose.x - midX) / (faceWidth / 2), -1, 1);
  const pitchRatio = clamp((nose.y - midY) / (faceHeight / 2), -1, 1);

  const yaw = yawRatio * MAX_YAW_DEG;
  const pitch = pitchRatio * MAX_PITCH_DEG;

  const roll = (Math.atan2(eyeB.y - eyeA.y, eyeB.x - eyeA.x) * 180) / Math.PI;

  return { yaw, pitch, roll };
}
