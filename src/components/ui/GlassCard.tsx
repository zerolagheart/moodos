import { motion, type HTMLMotionProps } from 'framer-motion';
import { forwardRef } from 'react';
import { cn } from '@/lib/cn';

type GlowColor = 'cyan' | 'emerald' | 'none';

export interface GlassCardProps extends HTMLMotionProps<'div'> {
  /** Accent glow shown on hover; 'none' disables the hover glow entirely */
  glow?: GlowColor;
  /** Reduces padding/border-radius for compact inline surfaces (chips, toolbars) */
  compact?: boolean;
  /** Disables the entrance animation, for cards inside already-animated parents */
  static?: boolean;
}

const glowClasses: Record<GlowColor, string> = {
  cyan: 'hover:shadow-glow hover:border-cyan-400/30',
  emerald: 'hover:shadow-glow-emerald hover:border-emerald-400/30',
  none: '',
};

/**
 * The single glassmorphic surface primitive used everywhere in MoodOS —
 * dashboard tiles, HUD panels, chat bubbles, settings rows. Centralizing
 * it here means the glass treatment (blur, border, gradient sheen) only
 * needs to be tuned once for the whole app to update.
 */
export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, glow = 'cyan', compact = false, static: isStatic = false, children, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        initial={isStatic ? undefined : { opacity: 0, y: 16, scale: 0.98 }}
        animate={isStatic ? undefined : { opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        className={cn(
          'glass-panel transition-all duration-300',
          compact ? 'rounded-2xl p-4' : 'rounded-3xl p-6',
          glowClasses[glow],
          className
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

GlassCard.displayName = 'GlassCard';
