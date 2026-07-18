import { Camera as CameraIcon, FlipHorizontal2 } from 'lucide-react';
import { SettingsSection } from './SettingsSection';
import { ToggleSwitch } from './ToggleSwitch';
import { useSystemStore } from '@/store/systemStore';
import { useCameraStore } from '@/store/cameraStore';
import { useCameraDevices } from '@/hooks/useCameraDevices';

export function CameraSelectionSetting() {
  const devices = useCameraDevices();
  const selectedCameraId = useSystemStore((s) => s.selectedCameraId);
  const setSelectedCameraId = useSystemStore((s) => s.setSelectedCameraId);
  const isMirrored = useCameraStore((s) => s.isMirrored);
  const toggleMirrored = useCameraStore((s) => s.toggleMirrored);

  return (
    <SettingsSection
      icon={<CameraIcon size={16} strokeWidth={1.75} />}
      title="Camera"
      description="Which camera MoodOS uses, and whether the preview is mirrored."
    >
      <div className="flex flex-col gap-4">
        <div>
          <label className="text-xs text-slate-400 mb-1.5 block">Device</label>
          {devices.length === 0 ? (
            <p className="text-xs text-slate-500">
              No cameras detected yet — grant camera access on the Human State or Camera page
              first.
            </p>
          ) : (
            <select
              value={selectedCameraId ?? ''}
              onChange={(e) => setSelectedCameraId(e.target.value || null)}
              className="w-full appearance-none rounded-xl bg-white/5 border border-white/10 text-sm text-slate-200 px-3 py-2.5 focus-ring cursor-pointer"
            >
              <option value="">Default camera</option>
              {devices.map((d) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || `Camera ${d.deviceId.slice(0, 6)}`}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/5">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <FlipHorizontal2 size={14} className="text-slate-500" />
            Mirror preview
          </div>
          <ToggleSwitch checked={isMirrored} onChange={toggleMirrored} label="Mirror camera preview" />
        </div>
      </div>
    </SettingsSection>
  );
}
