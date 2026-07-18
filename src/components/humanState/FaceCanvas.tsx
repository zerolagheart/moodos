import { useEffect, useRef } from 'react';
import { FaceLandmarker, type NormalizedLandmark, type Category } from '@mediapipe/tasks-vision';
import { detectForVideo } from '@/services/mediapipe/faceLandmarker';
import type { FaceTrackerStats } from '@/types/human';

interface FaceCanvasProps {
  video: HTMLVideoElement;
  landmarker: FaceLandmarker | null;
  onStats?: (stats: FaceTrackerStats) => void;
  /**
   * Fired on every processed frame (unthrottled) with the raw landmarks
   * and blendshape scores from the SAME detection pass used for drawing
   * — no duplicate inference call. Consumers (e.g. the Stage 3 Human
   * State Engine) must not call setState directly from this callback;
   * they should accumulate into refs and throttle their own React
   * updates, the same way this component does for onStats.
   */
  onFrame?: (
    landmarks: NormalizedLandmark[] | null,
    blendshapes: Category[] | null,
    timestampMs: number
  ) => void;
  className?: string;
}

/** How often throttled stats are allowed to reach React state (~4/sec). */
const STATS_INTERVAL_MS = 250;

/**
 * Draws the live face mesh directly to canvas on every animation frame.
 *
 * This intentionally runs detection AND drawing in one imperative rAF
 * loop with everything held in refs — never calling setState per frame.
 * At 30-60fps, 478 landmarks per frame, pushing that through React state
 * would re-render the whole tracker subtree every frame for no reason;
 * the canvas is the only thing that needs to update that fast. Stats
 * (fps, face-detected, landmark count) are throttled before they ever
 * touch React, since the UI only needs to reflect those a few times a
 * second.
 */
export function FaceCanvas({ video, landmarker, onStats, onFrame, className }: FaceCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>();
  const lastVideoTimeRef = useRef(-1);
  const frameTimestampsRef = useRef<number[]>([]);
  const lastStatsPushRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const loop = () => {
      rafRef.current = requestAnimationFrame(loop);

      if (!landmarker || video.readyState < 2 || video.videoWidth === 0) return;

      // Keep the drawing buffer matched to the video's native resolution
      // so normalized (0-1) landmark coordinates map to pixels correctly.
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }

      // Skip frames the video hasn't actually advanced on yet.
      if (video.currentTime === lastVideoTimeRef.current) return;
      lastVideoTimeRef.current = video.currentTime;

      const now = performance.now();
      let faces: NormalizedLandmark[][] = [];
      let blendshapes: Category[] | null = null;
      try {
        const result = detectForVideo(landmarker, video, now);
        faces = result.faceLandmarks ?? [];
        blendshapes = result.faceBlendshapes?.[0]?.categories ?? null;
      } catch {
        // Occasional transient decode errors are expected; just skip the frame.
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (faces.length > 0) {
        drawFaceMesh(ctx, faces[0], canvas.width, canvas.height);
      }

      onFrame?.(faces[0] ?? null, blendshapes, now);

      // Rolling 1-second FPS window
      const times = frameTimestampsRef.current;
      times.push(now);
      while (times.length && now - times[0] > 1000) times.shift();

      if (onStats && now - lastStatsPushRef.current > STATS_INTERVAL_MS) {
        lastStatsPushRef.current = now;
        onStats({
          faceDetected: faces.length > 0,
          landmarkCount: faces[0]?.length ?? 0,
          fps: times.length,
        });
      }
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video, landmarker, onStats, onFrame]);

  return <canvas ref={canvasRef} className={className} />;
}

/**
 * Renders the "AI vision" mesh: a faint full tesselation for texture,
 * plus brighter highlighted contours on the features that matter for
 * the Stage 3 metrics (eyes, brows, lips, face outline, irises).
 */
function drawFaceMesh(
  ctx: CanvasRenderingContext2D,
  landmarks: NormalizedLandmark[],
  width: number,
  height: number
) {
  const toPoint = (i: number) => ({ x: landmarks[i].x * width, y: landmarks[i].y * height });

  const strokeConnections = (
    connections: { start: number; end: number }[],
    color: string,
    lineWidth: number
  ) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    for (const { start, end } of connections) {
      const a = toPoint(start);
      const b = toPoint(end);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();
  };

  // Faint full mesh — scan-texture backdrop
  strokeConnections(FaceLandmarker.FACE_LANDMARKS_TESSELATION, 'rgba(56, 189, 248, 0.12)', 0.5);

  // Highlighted feature contours
  strokeConnections(FaceLandmarker.FACE_LANDMARKS_FACE_OVAL, 'rgba(125, 211, 252, 0.6)', 1.2);
  strokeConnections(FaceLandmarker.FACE_LANDMARKS_LEFT_EYE, 'rgba(52, 211, 153, 0.9)', 1.2);
  strokeConnections(FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE, 'rgba(52, 211, 153, 0.9)', 1.2);
  strokeConnections(FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW, 'rgba(52, 211, 153, 0.45)', 1);
  strokeConnections(FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW, 'rgba(52, 211, 153, 0.45)', 1);
  strokeConnections(FaceLandmarker.FACE_LANDMARKS_LIPS, 'rgba(56, 189, 248, 0.85)', 1.2);

  // Iris dots
  ctx.fillStyle = 'rgba(125, 211, 252, 0.95)';
  const irisPoints = [
    ...FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS,
    ...FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS,
  ];
  for (const { start } of irisPoints) {
    const p = toPoint(start);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}
