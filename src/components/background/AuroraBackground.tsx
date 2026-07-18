import { motion } from 'framer-motion';

/**
 * Slow-drifting aurora blobs behind everything else. Pure CSS/SVG blur,
 * no canvas — cheap enough to run continuously without competing with
 * the Three.js orb or MediaPipe inference for GPU/CPU budget.
 */
export function AuroraBackground() {
  return (
    <div className="fixed inset-0 -z-30 overflow-hidden" aria-hidden="true">
      <motion.div
        className="absolute -top-1/4 -left-1/4 h-[60vh] w-[60vh] rounded-full bg-cyan-500/20 blur-[120px]"
        animate={{
          x: [0, 60, -30, 0],
          y: [0, 40, 80, 0],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-1/3 -right-1/4 h-[55vh] w-[55vh] rounded-full bg-emerald-500/15 blur-[130px]"
        animate={{
          x: [0, -50, 30, 0],
          y: [0, 60, -40, 0],
        }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-0 left-1/3 h-[45vh] w-[45vh] rounded-full bg-cyan-400/10 blur-[100px]"
        animate={{
          x: [0, 30, -60, 0],
          y: [0, -30, 20, 0],
        }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}
