import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { GlassCard } from '@/components/ui/GlassCard';
import { useHumanStateStore } from '@/store/humanStateStore';

/**
 * Session-scoped focus/fatigue trend. Reads directly from
 * humanStateStore.history, which HumanStateEngine snapshots feed into
 * (throttled to ~2/sec) via useHumanStateSession. Full multi-day/weekly
 * analytics live in Stage 4 — this is the live, in-session view.
 */
export function EmotionTimeline() {
  const history = useHumanStateStore((s) => s.history);

  const data = history.map((point) => ({
    time: new Date(point.timestamp).toLocaleTimeString([], {
      minute: '2-digit',
      second: '2-digit',
    }),
    focus: Math.round(point.focus * 100),
    fatigue: Math.round(point.fatigue * 100),
  }));

  return (
    <GlassCard glow="cyan">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">
        Focus &amp; Fatigue Timeline
      </h3>
      {data.length < 2 ? (
        <div className="h-48 flex items-center justify-center text-sm text-slate-500 text-center px-6">
          Start a session to see live trends here.
        </div>
      ) : (
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="focusGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="fatigueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34d399" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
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
                fill="url(#focusGradient)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="fatigue"
                name="Fatigue"
                stroke="#34d399"
                fill="url(#fatigueGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </GlassCard>
  );
}
