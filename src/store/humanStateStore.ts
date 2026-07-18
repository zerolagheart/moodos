import { create } from 'zustand';
import type {
  HumanStateSnapshot,
  HumanStateHistoryPoint,
  AIActivityEntry,
} from '@/types/human';

const MAX_HISTORY_POINTS = 600; // ~5 min at the ~2 samples/sec useHumanStateSession pushes at
const MAX_ACTIVITY_ENTRIES = 50;

interface HumanStateState {
  current: HumanStateSnapshot | null;
  history: HumanStateHistoryPoint[];
  activityFeed: AIActivityEntry[];

  sessionStartedAt: number | null;

  /** Called by the Human State Engine (Stage 3) on every processed frame. */
  pushSnapshot: (snapshot: HumanStateSnapshot) => void;

  pushActivity: (entry: Omit<AIActivityEntry, 'id' | 'timestamp'>) => void;

  /** Clears prior data and marks a fresh session as started right now. */
  startSession: () => void;
  /** Stops the session clock but keeps current/history/activityFeed so the user can review them. */
  endSession: () => void;
  /** Explicit full clear — current, history, activity feed, and session clock all reset. */
  resetSession: () => void;
}

/**
 * Central store for all live and historical human-state data. This is the
 * contract the Stage 3 HumanStateEngine will write into, and what the
 * Stage 1 dashboard cards, Stage 2 HUD, and Stage 4 analytics charts all
 * read from — kept here now so every consumer down the line points at the
 * same shape.
 */
export const useHumanStateStore = create<HumanStateState>((set) => ({
  current: null,
  history: [],
  activityFeed: [],
  sessionStartedAt: null,

  pushSnapshot: (snapshot) =>
    set((s) => {
      const point: HumanStateHistoryPoint = {
        timestamp: snapshot.timestamp,
        focus: snapshot.focus,
        fatigue: snapshot.fatigue,
        blinkRate: snapshot.blinkRate,
        attention: snapshot.attention,
        emotion: snapshot.emotion.label,
      };
      const history = [...s.history, point].slice(-MAX_HISTORY_POINTS);
      return { current: snapshot, history };
    }),

  pushActivity: (entry) =>
    set((s) => {
      const full: AIActivityEntry = {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: Date.now(),
      };
      return { activityFeed: [full, ...s.activityFeed].slice(0, MAX_ACTIVITY_ENTRIES) };
    }),

  startSession: () =>
    set({
      current: null,
      history: [],
      activityFeed: [],
      sessionStartedAt: Date.now(),
    }),

  endSession: () => set({ sessionStartedAt: null }),

  resetSession: () =>
    set({
      current: null,
      history: [],
      activityFeed: [],
      sessionStartedAt: null,
    }),
}));
