import { clamp } from './smoothing';

interface ComputeFocusParams {
  /** 0-1, from eyeContact.ts */
  eyeContact: number;
  /** 0-1, inverse of recent yaw/pitch variance — steady head = high stability */
  headPoseStability: number;
  isSpeaking: boolean;
}

/**
 * Focus is treated as sustained gaze-at-screen plus a steady head — but
 * head stability is weighted down while speaking, since natural
 * conversational head movement shouldn't read as "unfocused."
 */
export function computeFocus({ eyeContact, headPoseStability, isSpeaking }: ComputeFocusParams): number {
  const stabilityWeight = isSpeaking ? 0.2 : 0.4;
  const eyeWeight = 1 - stabilityWeight;
  return clamp(eyeContact * eyeWeight + headPoseStability * stabilityWeight);
}
