import { AnimatePresence, motion } from 'framer-motion';
import { Info, AlertTriangle, Sparkle } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { useHumanStateStore } from '@/store/humanStateStore';
import { cn } from '@/lib/cn';
import type { AIActivityEntry } from '@/types/human';

const TONE_ICON: Record<AIActivityEntry['tone'], typeof Info> = {
  info: Info,
  warning: AlertTriangle,
  positive: Sparkle,
};

const TONE_COLOR: Record<AIActivityEntry['tone'], string> = {
  info: 'text-cyan-300 bg-cyan-400/10',
  warning: 'text-amber-300 bg-amber-400/10',
  positive: 'text-emerald-300 bg-emerald-400/10',
};

/**
 * Chronological feed of contextual observations. The messages themselves
 * are generated in hooks/useHumanStateSession.ts via threshold-crossing
 * edge detection — this component only renders whatever lands in the
 * store's activityFeed.
 */
export function AIActivity() {
  const feed = useHumanStateStore((s) => s.activityFeed);

  return (
    <GlassCard glow="cyan" className="flex flex-col">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">
        AI Activity
      </h3>
      <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {feed.length === 0 && (
            <p className="text-sm text-slate-500 py-4 text-center">
              Observations will appear here as your session runs.
            </p>
          )}
          {feed.map((entry) => {
            const Icon = TONE_ICON[entry.tone];
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-start gap-2.5 rounded-xl bg-white/[0.02] px-3 py-2"
              >
                <div
                  className={cn(
                    'h-6 w-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                    TONE_COLOR[entry.tone]
                  )}
                >
                  <Icon size={12} strokeWidth={2} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-300 leading-snug">{entry.message}</p>
                  <span className="text-[10px] text-slate-500">
                    {new Date(entry.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </GlassCard>
  );
}
