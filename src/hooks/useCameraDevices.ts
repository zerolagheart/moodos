import { useEffect, useState } from 'react';
import { useCameraStore } from '@/store/cameraStore';

/**
 * Enumerates available video input devices. Device labels are only
 * populated by the browser after camera permission has been granted at
 * least once, so this re-enumerates whenever cameraStore.status changes
 * (e.g. right after the user grants permission for the first time).
 *
 * Shared by CameraToolbar (Stage 2) and the Camera Selection setting
 * (Stage 6) so device-enumeration logic exists in exactly one place.
 */
export function useCameraDevices(): MediaDeviceInfo[] {
  const cameraStatus = useCameraStore((s) => s.status);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);

  useEffect(() => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    navigator.mediaDevices.enumerateDevices().then((all) => {
      setDevices(all.filter((d) => d.kind === 'videoinput'));
    });
  }, [cameraStatus]);

  return devices;
}
