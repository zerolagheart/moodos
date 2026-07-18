import { forwardRef, useImperativeHandle, useRef } from 'react';
import Webcam from 'react-webcam';

interface WebcamFeedProps {
  /** Specific camera device to request; omit for the browser default */
  deviceId?: string;
  onReady?: (video: HTMLVideoElement) => void;
  onError?: (message: string) => void;
  className?: string;
}

/**
 * Thin wrapper around react-webcam that exposes the underlying
 * HTMLVideoElement — both via ref (for FaceTracker to pass to the
 * landmarker/canvas) and via onReady callback (fired as soon as the
 * stream attaches). Mirroring is deliberately NOT handled here; it's
 * applied by FaceTracker to a wrapper div containing both this feed and
 * FaceCanvas, so the video and its mesh overlay always flip together.
 */
export const WebcamFeed = forwardRef<HTMLVideoElement, WebcamFeedProps>(
  ({ deviceId, onReady, onError, className }, ref) => {
    const webcamRef = useRef<Webcam>(null);

    useImperativeHandle(ref, () => webcamRef.current?.video as HTMLVideoElement, []);

    const videoConstraints: MediaTrackConstraints = {
      width: { ideal: 1280 },
      height: { ideal: 720 },
      facingMode: 'user',
      ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
    };

    return (
      <Webcam
        ref={webcamRef}
        audio={false}
        mirrored={false}
        videoConstraints={videoConstraints}
        className={className}
        onUserMedia={() => {
          const video = webcamRef.current?.video;
          if (video) onReady?.(video);
        }}
        onUserMediaError={(err) => {
          const message =
            err instanceof DOMException
              ? err.name === 'NotAllowedError'
                ? 'Camera permission was denied. Enable it in your browser settings to continue.'
                : err.message
              : 'Could not access the camera.';
          onError?.(message);
        }}
      />
    );
  }
);

WebcamFeed.displayName = 'WebcamFeed';
