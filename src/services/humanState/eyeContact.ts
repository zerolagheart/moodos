import { clamp, remap } from './smoothing';

/**
 * Eye contact / gaze-at-camera proxy, derived from head pose rather than
 * true gaze tracking (which would need iris-relative-to-eye-corner
 * geometry, not just head orientation — a reasonable Stage 3.1 upgrade).
 * Yaw is weighted more heavily than pitch since side-to-side turns read
 * as "looking away" more strongly than looking slightly up/down while
 * still facing the screen.
 */
export function computeEyeContact(yawDeg: number, pitchDeg: number): number {
  const yawScore = remap(Math.abs(yawDeg), 0, 30, 1, 0);
  const pitchScore = remap(Math.abs(pitchDeg), 0, 25, 1, 0);
  return clamp(yawScore * 0.6 + pitchScore * 0.4);
}
