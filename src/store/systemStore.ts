import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SensitivityLevel } from '@/types/human';

export type BootPhase = 'booting' | 'ready';
export type AccentColor = 'cyan' | 'emerald' | 'violet' | 'amber';
export type AssistantMode = 'local';

interface SystemState {
  bootPhase: BootPhase;
  setBootPhase: (phase: BootPhase) => void;

  // Settings — read by SettingsPage and consumed by the relevant services/components.
  accentColor: AccentColor;
  setAccentColor: (color: AccentColor) => void;

  aiSensitivity: SensitivityLevel;
  setAISensitivity: (level: SensitivityLevel) => void;

  notificationsEnabled: boolean;
  toggleNotifications: () => void;

  selectedCameraId: string | null;
  setSelectedCameraId: (id: string | null) => void;

  /**
   * Which AssistantResponder implementation is active. Only 'local' is
   * actually implemented (Stage 5) — this exists now so Settings can
   * show the real, honest state of that choice rather than the UI
   * pretending a backend option exists before one does.
   */
  assistantMode: AssistantMode;
}

/**
 * Global settings store, persisted to localStorage so preferences survive
 * reloads. bootPhase deliberately is NOT persisted — it's per-session
 * animation state, not a user preference — which is why it's excluded
 * via the `partialize` option below.
 */
export const useSystemStore = create<SystemState>()(
  persist(
    (set) => ({
      bootPhase: 'booting',
      setBootPhase: (phase) => set({ bootPhase: phase }),

      accentColor: 'cyan',
      setAccentColor: (color) => set({ accentColor: color }),

      aiSensitivity: 'medium',
      setAISensitivity: (level) => set({ aiSensitivity: level }),

      notificationsEnabled: true,
      toggleNotifications: () => set((s) => ({ notificationsEnabled: !s.notificationsEnabled })),

      selectedCameraId: null,
      setSelectedCameraId: (id) => set({ selectedCameraId: id }),

      assistantMode: 'local',
    }),
    {
      name: 'moodos-settings',
      partialize: (state) => ({
        accentColor: state.accentColor,
        aiSensitivity: state.aiSensitivity,
        notificationsEnabled: state.notificationsEnabled,
        selectedCameraId: state.selectedCameraId,
        assistantMode: state.assistantMode,
      }),
    }
  )
);
