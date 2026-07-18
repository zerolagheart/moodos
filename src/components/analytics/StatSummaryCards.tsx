import { Clock, Gauge, ListChecks, Timer } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { useSessionHistoryStore } from '@/store/sessionHistoryStore';

function formatDuration(ms: number): string {
  const totalMinutes = Math.round(ms / 60_000);
  if (totalMinutes < 1) return '<1 min';
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

/**
 * Headline numbers for the Analytics page, drawn from persisted session
 * history (sessionHistoryStore) rather than the live in-memory session,
 * since Analytics has no camera of its own — it's a report on past
 * sessions tracked via the Human State page.
 */
export function StatSummaryCards() {
  const sessions = useSessionHistoryStore((s) => s.sessions);
  const lastSession = sessions[0] ?? null;
  const totalDurationMs = sessions.reduce((sum, s) => sum + s.durationMs, 0);

  const stats = [
    { label: 'Last Session', value: lastSession ? formatDuration(lastSession.durationMs) : '—', icon: Timer },
    {
      label: 'Last Session Focus',
      value: lastSession ? `${Math.round(lastSession.avgFocus * 100)}%` : '—',
      icon: Gauge,
    },
    { label: 'Sessions Tracked', value: sessions.length.toString(), icon: ListChecks },
    {
      label: 'Total Time Tracked',
      value: sessions.length > 0 ? formatDuration(totalDurationMs) : '—',
      icon: Clock,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map(({ label, value, icon: Icon }) => (
        <GlassCard key={label} compact glow="cyan" className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-cyan-400/10 flex items-center justify-center text-cyan-300 shrink-0">
            <Icon size={16} strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 truncate">{label}</p>
            <p className="text-lg font-semibold font-mono text-slate-100">{value}</p>
          </div>
        </GlassCard>
      ))}
    </div>
  );
}
