import { Download } from 'lucide-react';
import { SettingsSection } from './SettingsSection';
import { useSessionHistoryStore } from '@/store/sessionHistoryStore';
import { exportSessionsAsJSON, exportSessionsAsCSV } from '@/services/export/exportSessions';

export function ExportSessionSetting() {
  const sessions = useSessionHistoryStore((s) => s.sessions);
  const hasSessions = sessions.length > 0;

  return (
    <SettingsSection
      icon={<Download size={16} strokeWidth={1.75} />}
      title="Export Session"
      description={
        hasSessions
          ? `Download all ${sessions.length} recorded session${sessions.length === 1 ? '' : 's'}.`
          : 'No sessions recorded yet — nothing to export.'
      }
    >
      <div className="flex gap-2">
        <button
          onClick={() => exportSessionsAsJSON(sessions)}
          disabled={!hasSessions}
          className="flex-1 rounded-xl px-3 py-2.5 text-xs font-medium bg-cyan-400/10 text-cyan-300 border border-cyan-400/30 hover:bg-cyan-400/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors focus-ring"
        >
          Export as JSON
        </button>
        <button
          onClick={() => exportSessionsAsCSV(sessions)}
          disabled={!hasSessions}
          className="flex-1 rounded-xl px-3 py-2.5 text-xs font-medium bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors focus-ring"
        >
          Export as CSV
        </button>
      </div>
    </SettingsSection>
  );
}
