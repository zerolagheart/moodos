import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

// NOTE: these are the standard public MediaPipe CDN URLs used across
// tasks-vision tutorials. If your network/CDN policy blocks jsdelivr or
// storage.googleapis.com, host the wasm bundle and .task model yourself
// and point these constants at your own paths instead.
const WASM_BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.17/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

let landmarkerPromise: Promise<FaceLandmarker> | null = null;

async function createLandmarker(delegate: 'GPU' | 'CPU'): Promise<FaceLandmarker> {
  const filesetResolver = await FilesetResolver.forVisionTasks(WASM_BASE);
  return FaceLandmarker.createFromOptions(filesetResolver, {
    baseOptions: {
      modelAssetPath: MODEL_URL,
      delegate,
    },
    runningMode: 'VIDEO',
    numFaces: 1,
    outputFaceBlendshapes: true,
    outputFacialTransformationMatrixes: true,
  });
}

/**
 * Lazily creates a single shared FaceLandmarker instance running in VIDEO
 * mode (not IMAGE, since MoodOS always processes a continuous webcam
 * stream). Cached in module scope so remounting FaceTracker — e.g.
 * switching between Camera and Human State pages — never re-downloads
 * the ~15MB model. Tries the GPU delegate first for performance, and
 * transparently falls back to CPU on devices/browsers without WebGL
 * compute support.
 */
export function loadFaceLandmarker(): Promise<FaceLandmarker> {
  if (!landmarkerPromise) {
    landmarkerPromise = createLandmarker('GPU').catch((gpuError) => {
      console.warn('[MoodOS] GPU delegate failed for FaceLandmarker, falling back to CPU:', gpuError);
      return createLandmarker('CPU');
    });
  }
  return landmarkerPromise;
}

/**
 * Thin wrapper around FaceLandmarker.detectForVideo, kept as a named
 * export so callers (FaceCanvas) don't reach into the landmarker instance
 * directly — keeps the MediaPipe API surface confined to this service.
 */
export function detectForVideo(
  landmarker: FaceLandmarker,
  video: HTMLVideoElement,
  timestampMs: number
) {
  return landmarker.detectForVideo(video, timestampMs);
}
