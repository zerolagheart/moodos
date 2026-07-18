import type { HumanStateHistoryPoint, SessionRecord, EmotionLabel } from '@/types/human';

// Sessions shorter than this many samples (e.g. camera toggled on/off
// within a couple seconds) are treated as noise and not persisted.
const MIN_SAMPLES_TO_RECORD = 3;

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/**
 * Reduces a completed session's raw history (as accumulated in
 * humanStateStore during the session) into a single SessionRecord for
 * long-term storage. Returns null for sessions too short to be
 * meaningful, so they don't pollute analytics with noise.
 */
export function summarizeSession(
  history: HumanStateHistoryPoint[],
  startedAt: number,
  endedAt: number
): SessionRecord | null {
  if (history.length < MIN_SAMPLES_TO_RECORD) return null;

  const emotionCounts: Partial<Record<EmotionLabel, number>> = {};
  for (const point of history) {
    emotionCounts[point.emotion] = (emotionCounts[point.emotion] ?? 0) + 1;
  }

  let dominantEmotion: EmotionLabel = 'neutral';
  let dominantCount = 0;
  for (const [label, count] of Object.entries(emotionCounts) as [EmotionLabel, number][]) {
    if (count > dominantCount) {
      dominantEmotion = label;
      dominantCount = count;
    }
  }

  return {
    id: `${startedAt}-${Math.random().toString(36).slice(2, 8)}`,
    startedAt,
    endedAt,
    durationMs: Math.max(0, endedAt - startedAt),
    avgFocus: average(history.map((p) => p.focus)),
    avgFatigue: average(history.map((p) => p.fatigue)),
    avgAttention: average(history.map((p) => p.attention)),
    avgBlinkRate: average(history.map((p) => p.blinkRate)),
    dominantEmotion,
    emotionCounts,
    sampleCount: history.length,
  };
}
