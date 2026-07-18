import { motion } from 'framer-motion';
import { StatSummaryCards } from '@/components/analytics/StatSummaryCards';
import { FocusTimeline } from '@/components/analytics/FocusTimeline';
import { BlinkTimeline } from '@/components/analytics/BlinkTimeline';
import { FatigueTrendChart } from '@/components/analytics/FatigueTrendChart';
import { EmotionHistoryChart } from '@/components/analytics/EmotionHistoryChart';
import { PeriodStats } from '@/components/analytics/PeriodStats';

/**
 * Analytics is a report on past sessions, not another camera view — it
 * has no LiveCamera of its own. "Focus Timeline" and "Blink Timeline"
 * read the current/most-recently-completed session from humanStateStore;
 * "Fatigue Trend", "Emotion History", and the Weekly/Monthly toggle read
 * the persisted, cross-session log in sessionHistoryStore.
 */
export function AnalyticsPage() {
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
            Stage 4
          </span>
          <h1 className="text-2xl font-semibold text-slate-50">Analytics</h1>
          <p className="text-sm text-slate-400 max-w-lg">
            Session trends and history — stored locally on this device, not synced anywhere.
          </p>
        </motion.div>

        <StatSummaryCards />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FocusTimeline />
          <BlinkTimeline />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FatigueTrendChart />
          <EmotionHistoryChart />
        </div>

        <PeriodStats />
      </div>
    </div>
  );
}
