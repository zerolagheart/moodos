import { AnimatePresence, motion } from 'framer-motion';
import { AICore } from '@/components/Orb/AICore';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { useBootSequence } from '@/hooks/useBootSequence';

/**
 * Home page. Shows a full-screen boot sequence on first load (guarded by
 * systemStore so it never replays on client-side nav back to '/'), then
 * reveals the AI Core + dashboard.
 */
export function HomePage() {
  const { isBooting, label, progress } = useBootSequence();

  return (
    <div className="min-h-screen flex flex-col items-center pt-32">
      <AnimatePresence mode="wait">
        {isBooting ? (
          <motion.div
            key="boot"
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-space-950/80 backdrop-blur-sm"
          >
            <div className="h-16 w-16 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" />
            <div className="flex flex-col items-center gap-2">
              <p className="font-mono text-xs tracking-widest text-cyan-300/80 uppercase">
                {label}
              </p>
              <div className="h-1 w-48 rounded-full bg-white/5 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                  animate={{ width: `${progress * 100}%` }}
                  transition={{ ease: 'easeOut', duration: 0.4 }}
                />
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-center gap-10 w-full"
          >
            <AICore size={320} activity={0.25} />
            <Dashboard />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
