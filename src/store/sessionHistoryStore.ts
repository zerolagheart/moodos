import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SessionRecord } from '@/types/human';

const MAX_STORED_SESSIONS = 500;

interface SessionHistoryState {
  sessions: SessionRecord[];
  addSession: (record: SessionRecord) => void;
  clearHistory: () => void;
}

/**
 * Persisted log of completed sessions, powering the Analytics page's
 * cross-session views (Fatigue Trend, Emotion History, Weekly/Monthly
 * Statistics). Backed by localStorage via zustand's persist middleware —
 * this is browser/device-local only. MoodOS has no backend in this
 * stack, so "weekly" and "monthly" stats reflect sessions recorded on
 * this device/browser, not synced across devices.
 *
 * Newest session is always sessions[0] — components that need
 * chronological (oldest-first) order for charts should reverse the
 * slice they read, not rely on storage order.
 */
export const useSessionHistoryStore = create<SessionHistoryState>()(
  persist(
    (set) => ({
      sessions: [],
      addSession: (record) =>
        set((s) => ({ sessions: [record, ...s.sessions].slice(0, MAX_STORED_SESSIONS) })),
      clearHistory: () => set({ sessions: [] }),
    }),
    { name: 'moodos-session-history' }
  )
);
