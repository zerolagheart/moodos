import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { GlassCard } from '@/components/ui/GlassCard';
import { useSessionHistoryStore } from '@/store/sessionHistoryStore';
import { EmptyState } from './EmptyState';
import type { EmotionLabel } from '@/types/human';

const EMOTION_COLORS: Record<EmotionLabel, string> = {
  neutral: '#64748b',
  happy: '#34d399',
  focused: '#38bdf8',
  tired: '#f59e0b',
  stressed: '#f87171',
  surprised: '#a78bfa',
  confused: '#fb923c',
};

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * How each completed session's dominant expression breaks down overall
 * — "in general, how have sessions read" rather than a moment-to-moment
 * view. Reads from persisted sessionHistoryStore, not the live session.
 */
export function EmotionHistoryChart() {
  const sessions = useSessionHistoryStore((s) => s.sessions);

  const counts: Partial<Record<EmotionLabel, number>> = {};
  for (const session of sessions) {
    counts[session.dominantEmotion] = (counts[session.dominantEmotion] ?? 0) + 1;
  }

  const data = (Object.entries(counts) as [EmotionLabel, number][])
    .map(([emotion, count]) => ({ emotion, count }))
    .sort((a, b) => b.count - a.count);

  return (
    <GlassCard glow="emerald">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">
        Emotion History
      </h3>
      {data.length === 0 ? (
        <EmptyState message="Complete a session to start building your emotion history." />
      ) : (
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 10, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <YAxis
                dataKey="emotion"
                type="category"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                tickFormatter={capitalize}
                axisLine={false}
                tickLine={false}
                width={70}
              />
              <Tooltip
                contentStyle={{
                  background: '#0c121f',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 12,
                  fontSize: 12,
                }}
                labelStyle={{ color: '#94a3b8' }}
                labelFormatter={capitalize}
                formatter={(value: number) => [`${value} session${value === 1 ? '' : 's'}`, 'Count']}
              />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {data.map((entry) => (
                  <Cell key={entry.emotion} fill={EMOTION_COLORS[entry.emotion]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </GlassCard>
  );
}
