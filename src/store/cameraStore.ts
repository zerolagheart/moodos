import { create } from 'zustand';
import type { CameraStatus } from '@/types/human';

interface CameraState {
  status: CameraStatus;
  setStatus: (status: CameraStatus) => void;

  isMirrored: boolean;
  toggleMirrored: () => void;

  errorMessage: string | null;
  setError: (message: string | null) => void;
}

/**
 * Camera lifecycle store. Deliberately holds status/UI-preference only —
 * the actual MediaStream and <video> element are owned by the LiveCamera
 * component (Stage 2) as refs, since MediaStream objects should not live
 * in Zustand (not serializable, not something the rest of the app should
 * react to directly).
 */
export const useCameraStore = create<CameraState>((set) => ({
  status: 'idle',
  setStatus: (status) => set({ status }),

  isMirrored: true,
  toggleMirrored: () => set((s) => ({ isMirrored: !s.isMirrored })),

  errorMessage: null,
  setError: (message) => set({ errorMessage: message }),
}));
