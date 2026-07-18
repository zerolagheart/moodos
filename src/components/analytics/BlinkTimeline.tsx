import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { GlassCard } from '@/components/ui/GlassCard';
import { useHumanStateStore } from '@/store/humanStateStore';
import { EmptyState } from './EmptyState';

export function BlinkTimeline() {
  const history = useHumanStateStore((s) => s.history);

  const data = history.map((point) => ({
    time: new Date(point.timestamp).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
    blinkRate: Math.round(point.blinkRate),
  }));

  return (
    <GlassCard glow="emerald">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">
        Blink Timeline
      </h3>
      {data.length < 2 ? (
        <EmptyState message="No session data yet — start tracking on the Human State page." />
      ) : (
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 10, fill: '#64748b' }}
                interval="preserveStartEnd"
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                width={28}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  background: '#0c121f',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 12,
                  fontSize: 12,
                }}
                labelStyle={{ color: '#94a3b8' }}
                formatter={(value: number) => [`${value}/min`, 'Blink Rate']}
              />
              <Bar dataKey="blinkRate" name="Blink Rate" fill="#34d399" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </GlassCard>
  );
}
