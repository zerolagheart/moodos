import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { GlassCard } from './GlassCard';

interface StagePlaceholderProps {
  icon: LucideIcon;
  title: string;
  description: string;
  stageLabel: string;
}

/**
 * Consistent placeholder for pages not yet built in the incremental
 * roadmap. Lets routing/nav/layout be fully tested against every route
 * now, and gets swapped out entirely (not extended) when its Stage lands.
 */
export function StagePlaceholder({ icon: Icon, title, description, stageLabel }: StagePlaceholderProps) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 24 }}
      >
        <GlassCard glow="cyan" className="max-w-md flex flex-col items-center text-center gap-4 py-10">
          <div className="h-14 w-14 rounded-2xl bg-cyan-400/10 flex items-center justify-center text-cyan-300">
            <Icon size={26} strokeWidth={1.75} />
          </div>
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-400/80">
              {stageLabel}
            </span>
            <h2 className="text-xl font-semibold text-slate-100 mt-1">{title}</h2>
            <p className="text-sm text-slate-400 mt-2">{description}</p>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
