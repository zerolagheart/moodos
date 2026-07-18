import { motion } from 'framer-motion';
import { ThemeSetting } from '@/components/settings/ThemeSetting';
import { CameraSelectionSetting } from '@/components/settings/CameraSelectionSetting';
import { AISensitivitySetting } from '@/components/settings/AISensitivitySetting';
import { NotificationsSetting } from '@/components/settings/NotificationsSetting';
import { PrivacySetting } from '@/components/settings/PrivacySetting';
import { ModelSelectionSetting } from '@/components/settings/ModelSelectionSetting';
import { ExportSessionSetting } from '@/components/settings/ExportSessionSetting';

/**
 * Every control here is wired to something real: Theme changes CSS
 * variables the ambient background actually reads, AI Sensitivity and
 * Notifications change useHumanStateSession's actual behavior, Camera
 * Selection shares state with CameraToolbar, Privacy's clear actions hit
 * real stores, Model Selection reflects Stage 5's actual responder, and
 * Export Session produces a real file download.
 */
export function SettingsPage() {
  return (
    <div className="min-h-screen px-4 pt-28 pb-16">
      <div className="max-w-2xl mx-auto flex flex-col gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="flex flex-col gap-1"
        >
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-400/80">
            Stage 6
          </span>
          <h1 className="text-2xl font-semibold text-slate-50">Settings</h1>
          <p className="text-sm text-slate-400 max-w-lg">
            Preferences are saved to this browser and persist across visits.
          </p>
        </motion.div>

        <div className="flex flex-col gap-4">
          <ThemeSetting />
          <CameraSelectionSetting />
          <AISensitivitySetting />
          <NotificationsSetting />
          <PrivacySetting />
          <ModelSelectionSetting />
          <ExportSessionSetting />
        </div>
      </div>
    </div>
  );
}
