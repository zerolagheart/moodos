import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { GlassCard } from '@/components/ui/GlassCard';
import { useSessionHistoryStore } from '@/store/sessionHistoryStore';
import { EmptyState } from './EmptyState';

const MAX_SESSIONS_SHOWN = 20;

/**
 * How average fatigue has trended across recent completed sessions —
 * distinct from the in-session Focus/Blink timelines above, which only
 * ever show the current/most recent session's raw data.
 */
export function FatigueTrendChart() {
  const sessions = useSessionHistoryStore((s) => s.sessions);

  // sessions[0] is newest; reverse so the chart reads oldest-to-newest, left to right.
  const data = [...sessions]
    .slice(0, MAX_SESSIONS_SHOWN)
    .reverse()
    .map((session) => ({
      label: new Date(session.endedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      fatigue: Math.round(session.avgFatigue * 100),
    }));

  return (
    <GlassCard glow="cyan">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">
        Fatigue Trend
      </h3>
      {data.length < 2 ? (
        <EmptyState message="Complete a few sessions to see how fatigue trends over time." />
      ) : (
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 10, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                width={28}
              />
              <Tooltip
                contentStyle={{
                  background: '#0c121f',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 12,
                  fontSize: 12,
                }}
                labelStyle={{ color: '#94a3b8' }}
              />
              <Line
                type="monotone"
                dataKey="fatigue"
                name="Avg Fatigue"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={{ r: 3, fill: '#f59e0b' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </GlassCard>
  );
}
