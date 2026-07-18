import { Gauge } from 'lucide-react';
import { SettingsSection } from './SettingsSection';
import { useSystemStore } from '@/store/systemStore';
import type { SensitivityLevel } from '@/types/human';
import { cn } from '@/lib/cn';

const LEVELS: { value: SensitivityLevel; label: string; hint: string }[] = [
  { value: 'low', label: 'Low', hint: 'Fewer, stronger-signal messages' },
  { value: 'medium', label: 'Medium', hint: 'Balanced' },
  { value: 'high', label: 'High', hint: 'Notices sooner, more messages' },
];

/**
 * Controls SENSITIVITY_PROFILES thresholds used by useHumanStateSession —
 * a real, functional setting, not decorative. See
 * services/humanState/sensitivityProfiles.ts for the exact values.
 */
export function AISensitivitySetting() {
  const aiSensitivity = useSystemStore((s) => s.aiSensitivity);
  const setAISensitivity = useSystemStore((s) => s.setAISensitivity);

  return (
    <SettingsSection
      icon={<Gauge size={16} strokeWidth={1.75} />}
      title="AI Sensitivity"
      description="How readily MoodOS flags fatigue, distraction, and focus streaks."
    >
      <div className="flex items-center gap-1 rounded-full bg-white/5 p-1">
        {LEVELS.map((level) => (
          <button
            key={level.value}
            onClick={() => setAISensitivity(level.value)}
            className={cn(
              'flex-1 rounded-full px-3 py-2 text-xs font-medium transition-colors focus-ring',
              aiSensitivity === level.value
                ? 'bg-cyan-400/15 text-cyan-300'
                : 'text-slate-500 hover:text-slate-300'
            )}
          >
            {level.label}
          </button>
        ))}
      </div>
      <p className="text-[11px] text-slate-500 mt-2">
        {LEVELS.find((l) => l.value === aiSensitivity)?.hint}
      </p>
    </SettingsSection>
  );
}
