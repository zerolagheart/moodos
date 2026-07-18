import { useState } from 'react';
import { motion } from 'framer-motion';
import { LiveCamera } from '@/components/humanState/LiveCamera';
import { GlassCard } from '@/components/ui/GlassCard';
import type { FaceTrackerStats } from '@/types/human';

/**
 * Live Camera page. Focused purely on the raw tracking pipeline —
 * feed, mesh HUD, frame rate, landmark count. Derived metrics (focus,
 * fatigue, emotion, blink rate) belong to the Human State Engine
 * (Stage 3) and will surface on HumanStatePage instead, reusing this
 * exact LiveCamera component underneath.
 */
export function CameraPage() {
  const [stats, setStats] = useState<FaceTrackerStats | null>(null);

  return (
    <div className="min-h-screen px-4 pt-28 pb-16">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="flex flex-col gap-1"
        >
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-400/80">
            Stage 2
          </span>
          <h1 className="text-2xl font-semibold text-slate-50">Live Camera</h1>
          <p className="text-sm text-slate-400 max-w-lg">
            On-device face tracking via MediaPipe's Face Landmarker — 478 points,
            processed entirely in your browser.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          <div className="md:col-span-2">
            <LiveCamera onStats={setStats} />
          </div>

          <GlassCard glow="emerald">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">
              Tracker Stats
            </h3>
            <StatRow
              label="Face Detected"
              value={stats ? (stats.faceDetected ? 'Yes' : 'No') : '—'}
              highlight={!!stats?.faceDetected}
            />
            <StatRow label="Landmarks" value={stats ? `${stats.landmarkCount}` : '—'} />
            <StatRow label="Inference FPS" value={stats ? `${stats.fps}` : '—'} />
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

function StatRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0">
      <span className="text-sm text-slate-400">{label}</span>
      <span className={`text-sm font-mono ${highlight ? 'text-emerald-400' : 'text-slate-200'}`}>
        {value}
      </span>
    </div>
  );
}
