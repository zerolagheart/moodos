import { useState } from 'react';
import { motion } from 'framer-motion';
import { LiveCamera } from '@/components/humanState/LiveCamera';
import { AIAnalysisCard } from '@/components/humanState/AIAnalysisCard';
import { FaceMetrics } from '@/components/humanState/FaceMetrics';
import { AIActivity } from '@/components/humanState/AIActivity';
import { EmotionTimeline } from '@/components/humanState/EmotionTimeline';
import { InsightCard } from '@/components/humanState/InsightCard';
import { useHumanStateSession } from '@/hooks/useHumanStateSession';

/**
 * The full Human State experience: reuses LiveCamera from Stage 2
 * unmodified, wiring its raw per-frame output into useHumanStateSession
 * (Stage 3), which drives everything else on this page via
 * humanStateStore. No component here talks to the camera or MediaPipe
 * directly — that boundary stays owned by LiveCamera/FaceTracker.
 */
export function HumanStatePage() {
  const [active, setActive] = useState(false);
  const { handleFrame } = useHumanStateSession(active);

  return (
    <div className="min-h-screen px-4 pt-28 pb-16">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="flex flex-col gap-1"
        >
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-400/80">
            Stage 3
          </span>
          <h1 className="text-2xl font-semibold text-slate-50">Human State</h1>
          <p className="text-sm text-slate-400 max-w-lg">
            Live focus, fatigue, and expression inference — computed entirely on-device from
            your face's tracked geometry, nothing sent anywhere.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start">
          <div className="lg:col-span-3 flex flex-col gap-4">
            <LiveCamera onFrame={handleFrame} onActiveChange={setActive} />
            <EmotionTimeline />
          </div>

          <div className="lg:col-span-2 flex flex-col gap-4">
            <AIAnalysisCard />
            <FaceMetrics />
            <InsightCard />
            <AIActivity />
          </div>
        </div>
      </div>
    </div>
  );
}
