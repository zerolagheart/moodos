import { useEffect, useState } from 'react';
import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import { loadFaceLandmarker } from '@/services/mediapipe/faceLandmarker';

interface UseFaceLandmarkerResult {
  landmarker: FaceLandmarker | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * Loads the shared FaceLandmarker model on mount. Deliberately does NOT
 * own the per-frame detection loop — that lives in FaceCanvas, which
 * needs to pair detection with drawing in a single imperative rAF loop
 * to avoid per-frame React re-renders. This hook only answers "is the
 * model ready to use yet."
 */
export function useFaceLandmarker(): UseFaceLandmarkerResult {
  const [landmarker, setLandmarker] = useState<FaceLandmarker | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    loadFaceLandmarker()
      .then((lm) => {
        if (cancelled) return;
        setLandmarker(lm);
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load face tracking model');
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { landmarker, isLoading, error };
}
