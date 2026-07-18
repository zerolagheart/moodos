import { GlassCard } from '@/components/ui/GlassCard';
import { useCameraStore } from '@/store/cameraStore';
import { useHumanStateStore } from '@/store/humanStateStore';
import { cn } from '@/lib/cn';

interface StatusRowProps {
  label: string;
  active: boolean;
  activeText: string;
  idleText: string;
}

function StatusRow({ label, active, activeText, idleText }: StatusRowProps) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
      <span className="text-sm text-slate-400">{label}</span>
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            active ? 'bg-emerald-400 shadow-[0_0_6px_2px_rgba(52,211,153,0.5)]' : 'bg-slate-600'
          )}
        />
        <span className={cn('text-xs font-medium', active ? 'text-emerald-400' : 'text-slate-500')}>
          {active ? activeText : idleText}
        </span>
      </div>
    </div>
  );
}

/**
 * Live-status readout for the systems a real session depends on. Reads
 * directly from cameraStore/humanStateStore so it reflects true state
 * once Stage 2/3 wire those stores up to the camera and inference engine.
 */
export function SystemStatus() {
  const cameraStatus = useCameraStore((s) => s.status);
  const sessionStartedAt = useHumanStateStore((s) => s.sessionStartedAt);

  return (
    <GlassCard glow="emerald" className="flex flex-col">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">
        System Status
      </h3>
      <StatusRow
        label="Camera"
        active={cameraStatus === 'active'}
        activeText="Active"
        idleText="Idle"
      />
      <StatusRow
        label="Human State Engine"
        active={sessionStartedAt !== null}
        activeText="Tracking"
        idleText="Standby"
      />
      <StatusRow label="AI Assistant" active={false} activeText="Connected" idleText="Standby" />
    </GlassCard>
  );
}
