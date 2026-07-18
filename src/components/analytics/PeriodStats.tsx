import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { GlassCard } from '@/components/ui/GlassCard';
import { useSessionHistoryStore } from '@/store/sessionHistoryStore';
import { filterSessionsSince, summarizePeriod, bucketByDay } from '@/services/analytics/aggregate';
import { EmptyState } from './EmptyState';
import { cn } from '@/lib/cn';

const DAY_MS = 24 * 60 * 60 * 1000;

type Period = 'week' | 'month';

function formatDuration(ms: number): string {
  const totalMinutes = Math.round(ms / 60_000);
  if (totalMinutes < 1) return '<1 min';
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

/** Fulfills both "Weekly Statistics" and "Monthly Statistics" via a single toggle, rather than two near-identical components. */
export function PeriodStats() {
  const [period, setPeriod] = useState<Period>('week');
  const sessions = useSessionHistoryStore((s) => s.sessions);

  const days = period === 'week' ? 7 : 30;
  const periodSessions = filterSessionsSince(sessions, Date.now() - days * DAY_MS);
  const summary = summarizePeriod(periodSessions);
  const buckets = bucketByDay(sessions, days);

  return (
    <GlassCard glow="cyan">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          {period === 'week' ? 'Weekly' : 'Monthly'} Statistics
        </h3>
        <div className="flex items-center gap-1 rounded-full bg-white/5 p-1">
          {(['week', 'month'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                'px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors focus-ring',
                period === p ? 'bg-cyan-400/15 text-cyan-300' : 'text-slate-500 hover:text-slate-300'
              )}
            >
              {p === 'week' ? 'Week' : 'Month'}
            </button>
          ))}
        </div>
      </div>

      {summary.sessionCount === 0 ? (
        <EmptyState
          heightClass="h-48"
          message={`No sessions recorded in the last ${period === 'week' ? '7 days' : '30 days'} yet.`}
        />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <MiniStat label="Sessions" value={summary.sessionCount.toString()} />
            <MiniStat label="Time Tracked" value={formatDuration(summary.totalDurationMs)} />
            <MiniStat label="Avg Focus" value={`${Math.round(summary.avgFocus * 100)}%`} />
          </div>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={buckets} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis
                  dataKey="dateLabel"
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  interval={period === 'month' ? 4 : 0}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  width={24}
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
                  formatter={(value: number) => [`${value} session${value === 1 ? '' : 's'}`, 'Sessions']}
                />
                <Bar dataKey="sessionCount" fill="#38bdf8" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </GlassCard>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/[0.02] px-3 py-2">
      <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
      <p className="text-sm font-mono text-slate-200 mt-0.5">{value}</p>
    </div>
  );
}
