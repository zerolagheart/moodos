import { motion } from 'framer-motion';
import { Scene } from './Scene';

interface AICoreProps {
  size?: number;
  activity?: number;
}

/**
 * The full "AI Core" presentational unit: glow ring + 3D Scene, sized and
 * animated for placement on the Home page. Kept separate from Scene.tsx
 * so the 3D canvas itself stays reusable (e.g. a smaller instance could
 * later live in the Header or AssistantPage without dragging along this
 * layout-specific glow chrome).
 */
export function AICore({ size = 340, activity = 0.3 }: AICoreProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.3 }}
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {/* Ambient glow rings behind the canvas */}
      <div className="absolute inset-0 rounded-full bg-cyan-400/10 blur-3xl animate-pulse-glow" />
      <div className="absolute inset-8 rounded-full border border-cyan-400/20" />
      <div className="absolute inset-16 rounded-full border border-emerald-400/10" />

      <Scene activity={activity} className="relative h-full w-full" />
    </motion.div>
  );
}
