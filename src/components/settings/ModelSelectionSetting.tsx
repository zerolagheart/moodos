import { Cpu, Check, Lock } from 'lucide-react';
import { SettingsSection } from './SettingsSection';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/lib/cn';

/**
 * Only 'local' is real — see services/assistant/types.ts for the
 * pluggable AssistantResponder interface a future backend option would
 * implement. Showing a disabled "coming soon" entry here is intentional:
 * it's honest about what's actually running rather than presenting a
 * fake choice.
 */
const OPTIONS = [
  { value: 'local' as const, label: 'Local (On-Device)', description: 'Rule-based, no external calls', available: true },
  { value: 'cloud' as const, label: 'Cloud LLM', description: 'Not yet connected', available: false },
];

export function ModelSelectionSetting() {
  const assistantMode = useSystemStore((s) => s.assistantMode);

  return (
    <SettingsSection
      icon={<Cpu size={16} strokeWidth={1.75} />}
      title="Model Selection"
      description="Which engine powers the AI Assistant's replies."
    >
      <div className="flex flex-col gap-2">
        {OPTIONS.map((option) => {
          const isActive = option.value === assistantMode;
          return (
            <div
              key={option.value}
              className={cn(
                'flex items-center justify-between rounded-xl px-3 py-2.5 border',
                isActive
                  ? 'bg-cyan-400/10 border-cyan-400/30'
                  : 'bg-white/[0.02] border-white/5 opacity-60'
              )}
            >
              <div>
                <p className="text-sm text-slate-200">{option.label}</p>
                <p className="text-[11px] text-slate-500">{option.description}</p>
              </div>
              {isActive ? (
                <Check size={15} className="text-cyan-300 shrink-0" />
              ) : (
                <Lock size={13} className="text-slate-600 shrink-0" />
              )}
            </div>
          );
        })}
      </div>
    </SettingsSection>
  );
}
