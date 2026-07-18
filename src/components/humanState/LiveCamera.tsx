import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera as CameraIcon } from 'lucide-react';
import type { NormalizedLandmark, Category } from '@mediapipe/tasks-vision';
import { GlassCard } from '@/components/ui/GlassCard';
import { CameraToolbar } from '@/components/camera/CameraToolbar';
import { FaceTracker } from './FaceTracker';
import { useCameraStore } from '@/store/cameraStore';
import type { FaceTrackerStats } from '@/types/human';

interface LiveCameraProps {
  onStats?: (stats: FaceTrackerStats | null) => void;
  /** Unthrottled per-frame landmarks/blendshapes, for the Stage 3 Human State Engine. */
  onFrame?: (
    landmarks: NormalizedLandmark[] | null,
    blendshapes: Category[] | null,
    timestampMs: number
  ) => void;
  /** Fires whenever the camera is switched on/off, so a page can drive a session hook off it. */
  onActiveChange?: (active: boolean) => void;
}

/**
 * Full camera experience: video frame (idle placeholder or live
 * FaceTracker) plus the toolbar underneath. This is the unit CameraPage
 * renders, and HumanStatePage (Stage 3) renders again — the on/off
 * lifecycle and error handling only need to exist in one place.
 */
export function LiveCamera({ onStats, onFrame, onActiveChange }: LiveCameraProps) {
  const [active, setActive] = useState(false);
  const status = useCameraStore((s) => s.status);
  const errorMessage = useCameraStore((s) => s.errorMessage);
  const setStatus = useCameraStore((s) => s.setStatus);
  const setError = useCameraStore((s) => s.setError);

  const handleToggle = useCallback(() => {
    setActive((prev) => {
      const next = !prev;
      if (next) {
        setStatus('requesting');
        setError(null);
      } else {
        setStatus('idle');
        onStats?.(null);
      }
      onActiveChange?.(next);
      return next;
    });
  }, [setStatus, setError, onStats, onActiveChange]);

  return (
    <div className="flex flex-col gap-4 w-full h-full">
      <GlassCard glow="cyan" static className="relative aspect-video w-full overflow-hidden p-0">
        <AnimatePresence mode="wait">
          {active ? (
            <motion.div
              key="live"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0"
            >
              <FaceTracker onStats={onStats} onFrame={onFrame} />
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center px-6"
            >
              <div className="h-14 w-14 rounded-2xl bg-cyan-400/10 flex items-center justify-center text-cyan-300">
                <CameraIcon size={24} strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-200">Camera is off</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  Start the camera to begin live face tracking — all inference runs on-device,
                  nothing leaves your browser.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {status === 'denied' && errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-3 left-3 right-3 rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs text-red-300 z-10"
          >
            {errorMessage}
          </motion.div>
        )}
      </GlassCard>

      <CameraToolbar active={active} onToggle={handleToggle} />
    </div>
  );
}
