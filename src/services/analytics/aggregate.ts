import type { SessionRecord } from '@/types/human';

const DAY_MS = 24 * 60 * 60 * 1000;

export interface PeriodSummary {
  sessionCount: number;
  totalDurationMs: number;
  avgFocus: number;
  avgFatigue: number;
  avgAttention: number;
}

export interface DayBucket {
  dateLabel: string;
  dayStart: number;
  sessionCount: number;
  totalDurationMs: number;
  avgFocus: number;
}

export function filterSessionsSince(sessions: SessionRecord[], sinceMs: number): SessionRecord[] {
  return sessions.filter((s) => s.endedAt >= sinceMs);
}

export function summarizePeriod(sessions: SessionRecord[]): PeriodSummary {
  if (sessions.length === 0) {
    return { sessionCount: 0, totalDurationMs: 0, avgFocus: 0, avgFatigue: 0, avgAttention: 0 };
  }
  return {
    sessionCount: sessions.length,
    totalDurationMs: sessions.reduce((sum, s) => sum + s.durationMs, 0),
    avgFocus: sessions.reduce((sum, s) => sum + s.avgFocus, 0) / sessions.length,
    avgFatigue: sessions.reduce((sum, s) => sum + s.avgFatigue, 0) / sessions.length,
    avgAttention: sessions.reduce((sum, s) => sum + s.avgAttention, 0) / sessions.length,
  };
}

function startOfLocalDay(timestampMs: number): number {
  const d = new Date(timestampMs);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/**
 * Buckets sessions into daily totals for the last `days` days, aligned to
 * the browser's local calendar day (not UTC), oldest-first — ready to
 * feed directly into a Recharts bar chart's `data` prop.
 */
export function bucketByDay(sessions: SessionRecord[], days: number): DayBucket[] {
  const todayStart = startOfLocalDay(Date.now());
  const buckets: DayBucket[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const dayStart = todayStart - i * DAY_MS;
    const dayEnd = dayStart + DAY_MS;
    const daySessions = sessions.filter((s) => s.endedAt >= dayStart && s.endedAt < dayEnd);

    buckets.push({
      dateLabel: new Date(dayStart).toLocaleDateString(undefined, { weekday: 'short' }),
      dayStart,
      sessionCount: daySessions.length,
      totalDurationMs: daySessions.reduce((sum, s) => sum + s.durationMs, 0),
      avgFocus:
        daySessions.length > 0
          ? daySessions.reduce((sum, s) => sum + s.avgFocus, 0) / daySessions.length
          : 0,
    });
  }

  return buckets;
}
