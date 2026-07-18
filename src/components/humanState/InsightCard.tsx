import { Lightbulb } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { useHumanStateStore } from '@/store/humanStateStore';
import type { HumanStateHistoryPoint } from '@/types/human';

/**
 * A single synthesized takeaway from the session so far — distinct from
 * AIActivity, which is a chronological log of discrete events. This card
 * answers "how's it going overall," not "what just happened."
 */
export function InsightCard() {
  const history = useHumanStateStore((s) => s.history);
  const sessionStartedAt = useHumanStateStore((s) => s.sessionStartedAt);

  const insight = deriveInsight(history, sessionStartedAt);

  return (
    <GlassCard glow="emerald" className="flex items-start gap-3">
      <div className="h-9 w-9 rounded-xl bg-emerald-400/10 flex items-center justify-center text-emerald-300 shrink-0">
        <Lightbulb size={16} strokeWidth={1.75} />
      </div>
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">
          Insight
        </h3>
        <p className="text-sm text-slate-300">{insight}</p>
      </div>
    </GlassCard>
  );
}

function deriveInsight(
  history: HumanStateHistoryPoint[],
  sessionStartedAt: number | null
): string {
  if (!sessionStartedAt || history.length < 4) {
    return 'Start a session to get a read on your focus and energy.';
  }

  const avgFocus = history.reduce((sum, p) => sum + p.focus, 0) / history.length;
  const avgFatigue = history.reduce((sum, p) => sum + p.fatigue, 0) / history.length;

  if (avgFatigue > 0.55) {
    return 'Fatigue signals have been elevated this session — a short break could help.';
  }
  if (avgFocus > 0.7) {
    return "You've held strong, steady focus this session. Nice work.";
  }
  if (avgFocus < 0.4) {
    return 'Focus has been a bit scattered — try minimizing distractions in view of the camera.';
  }
  return 'Your focus and energy look balanced and steady right now.';
}
