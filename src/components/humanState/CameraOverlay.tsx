import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, AlertTriangle, ScanFace } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { FaceTrackerStats } from '@/types/human';

interface CameraOverlayProps {
  isModelLoading: boolean;
  modelError: string | null;
  stats: FaceTrackerStats | null;
}

const CORNERS = [
  { key: 'tl', className: 'top-3 left-3 border-t-2 border-l-2 rounded-tl-xl' },
  { key: 'tr', className: 'top-3 right-3 border-t-2 border-r-2 rounded-tr-xl' },
  { key: 'bl', className: 'bottom-3 left-3 border-b-2 border-l-2 rounded-bl-xl' },
  { key: 'br', className: 'bottom-3 right-3 border-b-2 border-r-2 rounded-br-xl' },
] as const;

/**
 * Pure presentational HUD chrome layered above the mirrored video+canvas
 * stack. Never mirrored itself (FaceTracker keeps this outside the
 * flipped wrapper) so status text always reads correctly.
 */
export function CameraOverlay({ isModelLoading, modelError, stats }: CameraOverlayProps) {
  const tracking = !isModelLoading && !modelError;

  return (
    <div className="absolute inset-0 pointer-events-none">
      {CORNERS.map((corner) => (
        <div
          key={corner.key}
          className={cn('absolute h-7 w-7 border-cyan-400/40', corner.className)}
        />
      ))}

      {tracking && (
        <motion.div
          className="absolute left-4 right-4 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent"
          animate={{ top: ['6%', '94%', '6%'] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Status badge */}
      <div className="absolute top-4 left-4 flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/10 px-3 py-1.5">
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            stats?.faceDetected
              ? 'bg-emerald-400 shadow-[0_0_6px_2px_rgba(52,211,153,0.6)]'
              : 'bg-slate-500'
          )}
        />
        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-300">
          {isModelLoading
            ? 'Loading model'
            : modelError
              ? 'Model error'
              : stats?.faceDetected
                ? 'Tracking'
                : 'No face detected'}
        </span>
      </div>

      {/* FPS readout, top-right */}
      {tracking && stats && (
        <div className="absolute top-4 right-4 rounded-full bg-black/50 backdrop-blur-md border border-white/10 px-3 py-1.5">
          <span className="text-[11px] font-mono text-cyan-300">{stats.fps} fps</span>
        </div>
      )}

      <AnimatePresence>
        {isModelLoading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-space-950/50"
          >
            <Loader2 className="animate-spin text-cyan-400" size={28} strokeWidth={1.75} />
            <p className="text-xs font-mono uppercase tracking-widest text-slate-400">
              Loading face model
            </p>
          </motion.div>
        )}

        {modelError && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-space-950/60 px-6 text-center"
          >
            <AlertTriangle className="text-red-400" size={26} strokeWidth={1.75} />
            <p className="text-xs text-red-300 max-w-xs">{modelError}</p>
          </motion.div>
        )}

        {!isModelLoading && !modelError && !stats?.faceDetected && (
          <motion.div
            key="no-face"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-14 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full bg-black/50 backdrop-blur-md border border-white/10 px-3 py-1.5"
          >
            <ScanFace size={13} className="text-slate-400" />
            <span className="text-[11px] text-slate-400">Center your face in frame</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
