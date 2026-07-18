import { Bell } from 'lucide-react';
import { SettingsSection } from './SettingsSection';
import { ToggleSwitch } from './ToggleSwitch';
import { useSystemStore } from '@/store/systemStore';

/** Gates whether useHumanStateSession ever calls pushActivity — metrics/charts stay live either way. */
export function NotificationsSetting() {
  const notificationsEnabled = useSystemStore((s) => s.notificationsEnabled);
  const toggleNotifications = useSystemStore((s) => s.toggleNotifications);

  return (
    <SettingsSection
      icon={<Bell size={16} strokeWidth={1.75} />}
      title="Notifications"
      description="Proactive observations in the AI Activity feed, like fatigue or distraction alerts."
    >
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-300">
          {notificationsEnabled ? 'Enabled' : 'Disabled'}
        </span>
        <ToggleSwitch
          checked={notificationsEnabled}
          onChange={toggleNotifications}
          label="Toggle proactive notifications"
        />
      </div>
    </SettingsSection>
  );
}
