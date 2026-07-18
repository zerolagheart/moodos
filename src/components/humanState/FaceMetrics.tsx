import { GlassCard } from '@/components/ui/GlassCard';
import { MetricBar } from './MetricBar';
import { useHumanStateStore } from '@/store/humanStateStore';

/**
 * Numeric/visual readout of the current HumanStateSnapshot. Pure
 * presentation — all the actual computation lives in
 * services/humanState/HumanStateEngine.ts.
 */
export function FaceMetrics() {
  const current = useHumanStateStore((s) => s.current);

  return (
    <GlassCard glow="cyan">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">
        Face Metrics
      </h3>

      <div className="flex flex-col gap-4">
        <MetricBar label="Eye Contact" value={current?.eyeContact ?? 0} color="cyan" />
        <MetricBar label="Attention" value={current?.attention ?? 0} color="cyan" />
        <MetricBar label="Focus" value={current?.focus ?? 0} color="emerald" />
        <MetricBar
          label="Fatigue"
          value={current?.fatigue ?? 0}
          color={current && current.fatigue > 0.6 ? 'red' : 'amber'}
        />
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4 mt-5 pt-4 border-t border-white/5">
        <Readout label="Blink Rate" value={current ? `${current.blinkRate.toFixed(0)}/min` : '—'} />
        <Readout
          label="EAR"
          value={current ? ((current.earLeft + current.earRight) / 2).toFixed(3) : '—'}
        />
        <Readout label="MAR" value={current ? current.mar.toFixed(3) : '—'} />
        <Readout label="Speaking" value={current ? (current.isSpeaking ? 'Yes' : 'No') : '—'} />
        <Readout label="Yaw" value={current ? `${current.headPose.yaw.toFixed(1)}°` : '—'} />
        <Readout label="Pitch" value={current ? `${current.headPose.pitch.toFixed(1)}°` : '—'} />
      </div>
    </GlassCard>
  );
}

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] uppercase tracking-wider text-slate-500">{label}</span>
      <span className="text-sm font-mono text-slate-200">{value}</span>
    </div>
  );
}
