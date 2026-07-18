import type { Category } from '@mediapipe/tasks-vision';
import type { EmotionLabel, EmotionState } from '@/types/human';
import { clamp } from './smoothing';

function score(categories: Category[], name: string): number {
  return categories.find((c) => c.categoryName === name)?.score ?? 0;
}

/**
 * Heuristic emotion classifier built on MediaPipe's ARKit-style face
 * blendshape scores (52 named facial-action values, already enabled via
 * `outputFaceBlendshapes: true` in the landmarker service).
 *
 * This is explicitly NOT a validated affect-recognition model — it's a
 * small, explainable set of weighted rules meant for a casual, ambient
 * "how do you seem right now" signal in the UI, not for any clinical,
 * security, hiring, or otherwise high-stakes use. Labels should read as
 * suggestive observations about facial expression, not claims about how
 * someone actually feels — the UI copy that surfaces these (AIAnalysisCard,
 * AIActivity messages) is deliberately phrased around what's visible in
 * the expression rather than asserting an internal emotional state.
 *
 * 'focused' is intentionally absent from this distribution — there's no
 * reliable blendshape signal for sustained attention, so the engine
 * layers that label on top using the focus score instead (see
 * HumanStateEngine.process).
 */
export function computeEmotion(categories: Category[]): EmotionState {
  const smile = (score(categories, 'mouthSmileLeft') + score(categories, 'mouthSmileRight')) / 2;
  const browDown = (score(categories, 'browDownLeft') + score(categories, 'browDownRight')) / 2;
  const browInnerUp = score(categories, 'browInnerUp');
  const browOuterUpL = score(categories, 'browOuterUpLeft');
  const browOuterUpR = score(categories, 'browOuterUpRight');
  const browOuterUp = (browOuterUpL + browOuterUpR) / 2;
  const jawOpen = score(categories, 'jawOpen');
  const eyeWide = (score(categories, 'eyeWideLeft') + score(categories, 'eyeWideRight')) / 2;
  const eyeDroop = (score(categories, 'eyeBlinkLeft') + score(categories, 'eyeBlinkRight')) / 2;
  const mouthPress = (score(categories, 'mouthPressLeft') + score(categories, 'mouthPressRight')) / 2;
  const mouthFrown = (score(categories, 'mouthFrownLeft') + score(categories, 'mouthFrownRight')) / 2;
  const browAsymmetry = Math.abs(browOuterUpL - browOuterUpR);

  const distribution: Partial<Record<EmotionLabel, number>> = {
    happy: clamp(smile * 1.1),
    surprised: clamp(browInnerUp * 0.5 + eyeWide * 0.3 + jawOpen * 0.4),
    stressed: clamp(browDown * 0.7 + mouthPress * 0.3),
    tired: clamp(eyeDroop * 0.7 + mouthFrown * 0.2),
    confused: clamp(browAsymmetry * 1.5 + browDown * 0.2),
  };
  distribution.neutral = clamp(
    1 - Math.max(smile, browDown, eyeDroop, browOuterUp, jawOpen, browAsymmetry) * 1.2
  );

  let dominant: EmotionLabel = 'neutral';
  let dominantScore = distribution.neutral ?? 0;
  for (const [label, value] of Object.entries(distribution) as [EmotionLabel, number][]) {
    if (value > dominantScore) {
      dominant = label;
      dominantScore = value;
    }
  }

  return { label: dominant, confidence: clamp(dominantScore), distribution };
}
