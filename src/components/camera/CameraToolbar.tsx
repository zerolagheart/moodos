import { Camera, CameraOff, FlipHorizontal2, ChevronDown } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { useCameraStore } from '@/store/cameraStore';
import { useSystemStore } from '@/store/systemStore';
import { useCameraDevices } from '@/hooks/useCameraDevices';
import { cn } from '@/lib/cn';

interface CameraToolbarProps {
  active: boolean;
  onToggle: () => void;
}

/**
 * Controls for the live camera: start/stop, mirror toggle, and a device
 * picker when more than one camera is available. Device enumeration is
 * shared with the Settings page's Camera Selection control via
 * useCameraDevices.
 */
export function CameraToolbar({ active, onToggle }: CameraToolbarProps) {
  const isMirrored = useCameraStore((s) => s.isMirrored);
  const toggleMirrored = useCameraStore((s) => s.toggleMirrored);
  const selectedCameraId = useSystemStore((s) => s.selectedCameraId);
  const setSelectedCameraId = useSystemStore((s) => s.setSelectedCameraId);
  const devices = useCameraDevices();

  return (
    <GlassCard compact static glow="none" className="flex flex-wrap items-center gap-3">
      <button
        onClick={onToggle}
        className={cn(
          'flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium border transition-colors focus-ring',
          active
            ? 'bg-red-500/10 text-red-300 hover:bg-red-500/20 border-red-500/30'
            : 'bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20 border-emerald-400/30'
        )}
      >
        {active ? <CameraOff size={15} strokeWidth={2} /> : <Camera size={15} strokeWidth={2} />}
        {active ? 'Stop Camera' : 'Start Camera'}
      </button>

      <button
        onClick={toggleMirrored}
        className={cn(
          'flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium border transition-colors focus-ring',
          isMirrored
            ? 'bg-cyan-400/10 text-cyan-300 border-cyan-400/30'
            : 'bg-white/5 text-slate-400 border-white/10 hover:text-slate-300'
        )}
      >
        <FlipHorizontal2 size={14} strokeWidth={2} />
        Mirror
      </button>

      {devices.length > 1 && (
        <div className="relative flex-1 min-w-[160px]">
          <select
            value={selectedCameraId ?? ''}
            onChange={(e) => setSelectedCameraId(e.target.value || null)}
            className="w-full appearance-none rounded-full bg-white/5 border border-white/10 text-xs text-slate-300 px-3 py-2 pr-8 focus-ring cursor-pointer"
          >
            <option value="">Default camera</option>
            {devices.map((d) => (
              <option key={d.deviceId} value={d.deviceId}>
                {d.label || `Camera ${d.deviceId.slice(0, 6)}`}
              </option>
            ))}
          </select>
          <ChevronDown
            size={13}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
          />
        </div>
      )}
    </GlassCard>
  );
}
