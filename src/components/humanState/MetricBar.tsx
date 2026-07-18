import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

interface MetricBarProps {
  label: string;
  /** 0-1 */
  value: number;
  displayValue?: string;
  color?: 'cyan' | 'emerald' | 'amber' | 'red';
}

const COLOR_MAP: Record<NonNullable<MetricBarProps['color']>, string> = {
  cyan: 'from-cyan-500 to-cyan-300',
  emerald: 'from-emerald-500 to-emerald-300',
  amber: 'from-amber-500 to-amber-300',
  red: 'from-red-500 to-red-400',
};

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/**
 * Shared horizontal progress bar for any 0-1 human-state score. Used by
 * FaceMetrics for eye contact/attention/focus/fatigue, and reusable by
 * Stage 4's analytics cards for the same underlying values.
 */
export function MetricBar({ label, value, displayValue, color = 'cyan' }: MetricBarProps) {
  const pct = Math.round(clamp01(value) * 100);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono text-slate-300">{displayValue ?? `${pct}%`}</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
        <motion.div
          className={cn('h-full rounded-full bg-gradient-to-r', COLOR_MAP[color])}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        />
      </div>
    </div>
  );
}
