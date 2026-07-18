import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { GlassCard } from '@/components/ui/GlassCard';
import { useHumanStateStore } from '@/store/humanStateStore';
import { EmptyState } from './EmptyState';

/**
 * Focus-only view of the live/most-recent session, reading directly from
 * humanStateStore.history (kept around after a session ends, cleared on
 * the next session's start — see hooks/useHumanStateSession.ts).
 */
export function FocusTimeline() {
  const history = useHumanStateStore((s) => s.history);

  const data = history.map((point) => ({
    time: new Date(point.timestamp).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
    focus: Math.round(point.focus * 100),
  }));

  return (
    <GlassCard glow="cyan">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">
        Focus Timeline
      </h3>
      {data.length < 2 ? (
        <EmptyState message="No session data yet — start tracking on the Human State page." />
      ) : (
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="focusOnlyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 10, fill: '#64748b' }}
                interval="preserveStartEnd"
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
              <Area
                type="monotone"
                dataKey="focus"
                name="Focus"
                stroke="#38bdf8"
                fill="url(#focusOnlyGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </GlassCard>
  );
}
