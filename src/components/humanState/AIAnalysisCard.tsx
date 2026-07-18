import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { useHumanStateStore } from '@/store/humanStateStore';
import type { EmotionLabel } from '@/types/human';

// Copy is deliberately phrased around what's visible in the expression
// ("your brow", "your expression reads") rather than asserting an
// internal emotional state — this is a heuristic read of facial
// blendshapes, not a claim about how someone actually feels.
const EMOTION_COPY: Record<EmotionLabel, { label: string; blurb: string }> = {
  neutral: { label: 'Neutral', blurb: 'Your expression reads calm and even.' },
  happy: { label: 'Happy', blurb: 'You appear to be in good spirits.' },
  focused: { label: 'Focused', blurb: 'Sustained attention on the screen.' },
  tired: { label: 'Tired', blurb: 'Signs of fatigue in your blink pattern.' },
  stressed: { label: 'Stressed', blurb: 'A furrowed brow suggests some tension.' },
  surprised: { label: 'Surprised', blurb: 'Something just caught your attention.' },
  confused: { label: 'Confused', blurb: 'Your expression looks a little puzzled.' },
};

/**
 * Headline card summarizing the engine's current read on expression.
 * Deliberately the most "AI-forward" card on the page — this is where
 * MoodOS's personality shows up — but its copy stays hedged (see
 * services/humanState/emotion.ts for the full rationale).
 */
export function AIAnalysisCard() {
  const current = useHumanStateStore((s) => s.current);
  const emotion = current?.emotion.label ?? 'neutral';
  const copy = EMOTION_COPY[emotion];
  const confidence = current ? Math.round(current.emotion.confidence * 100) : 0;

  return (
    <GlassCard glow="emerald" className="relative overflow-hidden">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">
            AI Analysis
          </h3>
          <AnimatePresence mode="wait">
            <motion.h2
              key={emotion}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="text-2xl font-semibold text-gradient-cyan"
            >
              {copy.label}
            </motion.h2>
          </AnimatePresence>
          <p className="text-sm text-slate-400 mt-1 max-w-xs">
            {current?.faceDetected ? copy.blurb : 'Waiting for a face to analyze.'}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <div className="h-10 w-10 rounded-xl bg-cyan-400/10 flex items-center justify-center text-cyan-300">
            <Sparkles size={18} strokeWidth={1.75} />
          </div>
          <span className="text-[11px] font-mono text-slate-500">{confidence}% conf.</span>
        </div>
      </div>
    </GlassCard>
  );
}
