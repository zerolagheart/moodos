import { useCallback, useState } from 'react';
import type { NormalizedLandmark, Category } from '@mediapipe/tasks-vision';
import { WebcamFeed } from '@/components/camera/WebcamFeed';
import { FaceCanvas } from './FaceCanvas';
import { CameraOverlay } from './CameraOverlay';
import { useFaceLandmarker } from '@/hooks/useFaceLandmarker';
import { useCameraStore } from '@/store/cameraStore';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/lib/cn';
import type { FaceTrackerStats } from '@/types/human';

interface FaceTrackerProps {
  /** Bubbles throttled tracking stats up to whatever page/panel wants to show them. */
  onStats?: (stats: FaceTrackerStats) => void;
  /** Unthrottled per-frame landmarks/blendshapes, for the Stage 3 Human State Engine. */
  onFrame?: (
    landmarks: NormalizedLandmark[] | null,
    blendshapes: Category[] | null,
    timestampMs: number
  ) => void;
  className?: string;
}

/**
 * The reusable "camera + MediaPipe + HUD" unit. Only mounted while the
 * camera is meant to be on — the parent (LiveCamera) controls mount/
 * unmount rather than passing an `active` flag, so tearing down this
 * component is what stops the underlying MediaStream.
 *
 * Mirroring is applied to a wrapper div around WebcamFeed + FaceCanvas
 * only — CameraOverlay sits outside that wrapper so HUD text and badges
 * never flip along with the mirrored video.
 *
 * This component intentionally does no metric derivation (focus,
 * fatigue, emotion) — it only reports whether a face is visible and at
 * what frame rate. The Human State Engine (Stage 3) will reuse this
 * exact component and layer its calculations on top of the raw
 * landmarks, rather than duplicating the camera/canvas plumbing.
 */
export function FaceTracker({ onStats, onFrame, className }: FaceTrackerProps) {
  const isMirrored = useCameraStore((s) => s.isMirrored);
  const selectedCameraId = useSystemStore((s) => s.selectedCameraId);
  const setStatus = useCameraStore((s) => s.setStatus);
  const setError = useCameraStore((s) => s.setError);

  const { landmarker, isLoading: isModelLoading, error: modelError } = useFaceLandmarker();

  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const [stats, setStats] = useState<FaceTrackerStats | null>(null);

  const handleReady = useCallback(
    (v: HTMLVideoElement) => {
      setVideo(v);
      setStatus('active');
      setError(null);
    },
    [setStatus, setError]
  );

  const handleError = useCallback(
    (message: string) => {
      setError(message);
      setStatus('denied');
    },
    [setError, setStatus]
  );

  const handleStats = useCallback(
    (next: FaceTrackerStats) => {
      setStats(next);
      onStats?.(next);
    },
    [onStats]
  );

  return (
    <div className={cn('relative h-full w-full', className)}>
      <div className={cn('absolute inset-0', isMirrored && 'scale-x-[-1]')}>
        <WebcamFeed
          deviceId={selectedCameraId ?? undefined}
          onReady={handleReady}
          onError={handleError}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {video && (
          <FaceCanvas
            video={video}
            landmarker={landmarker}
            onStats={handleStats}
            onFrame={onFrame}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
      </div>

      <CameraOverlay isModelLoading={isModelLoading} modelError={modelError} stats={stats} />
    </div>
  );
}
