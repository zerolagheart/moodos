import { useState } from 'react';
import { ShieldCheck, Trash2 } from 'lucide-react';
import { SettingsSection } from './SettingsSection';
import { useSessionHistoryStore } from '@/store/sessionHistoryStore';
import { useAssistantStore } from '@/store/assistantStore';

/**
 * MoodOS's actual privacy posture, stated plainly: all face tracking and
 * inference runs on-device (Stages 2-3), and the only thing persisted is
 * localStorage session summaries (Stage 4) — nothing is uploaded, because
 * there's no backend in this stack to upload it to. This section says
 * that directly rather than a generic privacy-policy placeholder.
 */
export function PrivacySetting() {
  const clearSessionHistory = useSessionHistoryStore((s) => s.clearHistory);
  const clearChat = useAssistantStore((s) => s.clear);
  const [confirmedClear, setConfirmedClear] = useState(false);

  const handleClearHistory = () => {
    if (!confirmedClear) {
      setConfirmedClear(true);
      return;
    }
    clearSessionHistory();
    setConfirmedClear(false);
  };

  return (
    <SettingsSection
      icon={<ShieldCheck size={16} strokeWidth={1.75} />}
      title="Privacy"
      description="What MoodOS tracks, and where it goes."
    >
      <ul className="text-xs text-slate-400 space-y-1.5 mb-4 list-disc list-inside">
        <li>Face tracking and all metric calculations run entirely in your browser.</li>
        <li>Video is never recorded, uploaded, or sent anywhere.</li>
        <li>Session summaries are saved to this browser's local storage only.</li>
        <li>Closing the tab stops tracking immediately — nothing runs in the background.</li>
      </ul>

      <div className="flex flex-col gap-2 pt-3 border-t border-white/5">
        <button
          onClick={handleClearHistory}
          onBlur={() => setConfirmedClear(false)}
          className={
            confirmedClear
              ? 'flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium bg-red-500/15 text-red-300 border border-red-500/30 transition-colors focus-ring'
              : 'flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium bg-white/5 text-slate-400 hover:text-red-300 border border-white/10 transition-colors focus-ring'
          }
        >
          <Trash2 size={13} />
          {confirmedClear ? 'Click again to confirm — this cannot be undone' : 'Clear session history'}
        </button>

        <button
          onClick={clearChat}
          className="flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium bg-white/5 text-slate-400 hover:text-slate-300 border border-white/10 transition-colors focus-ring"
        >
          <Trash2 size={13} />
          Clear assistant chat
        </button>
      </div>
    </SettingsSection>
  );
}
