import { useCallback, useEffect, useRef } from 'react';
import type { NormalizedLandmark, Category } from '@mediapipe/tasks-vision';
import { HumanStateEngine } from '@/services/humanState/HumanStateEngine';
import { summarizeSession } from '@/services/humanState/sessionSummary';
import { SENSITIVITY_PROFILES } from '@/services/humanState/sensitivityProfiles';
import { useHumanStateStore } from '@/store/humanStateStore';
import { useSessionHistoryStore } from '@/store/sessionHistoryStore';
import { useSystemStore } from '@/store/systemStore';

const SNAPSHOT_PUSH_INTERVAL_MS = 500; // ~2 UI updates/sec is plenty for metric bars and charts
const FOCUS_MILESTONE_MS = 5 * 60 * 1000; // announce every 5 continuous focused minutes
const FATIGUE_RESET_MARGIN = 0.1; // hysteresis so the message doesn't refire right at the boundary

/**
 * Bridges FaceCanvas's raw per-frame callback to the Human State Engine
 * and the Zustand store. This is the one place that decides WHEN a
 * computed snapshot becomes a UI update or an activity-feed message —
 * the engine itself (services/humanState/HumanStateEngine.ts) stays pure
 * and side-effect-free.
 *
 * `handleFrame` runs on every tracked frame but only touches React state
 * (via the store) at a throttled rate, or on discrete threshold crossings
 * — never on every frame — to avoid re-rendering the metrics UI at
 * camera framerate.
 *
 * Two Settings-page controls plug in here directly: `aiSensitivity`
 * selects which SENSITIVITY_PROFILES thresholds are used, and
 * `notificationsEnabled` gates whether any activity-feed message fires
 * at all (the engine still runs and the metrics UI still updates either
 * way — only the proactive messages are suppressed).
 */
export function useHumanStateSession(active: boolean) {
  const engineRef = useRef<HumanStateEngine>();
  if (!engineRef.current) engineRef.current = new HumanStateEngine();

  const pushSnapshot = useHumanStateStore((s) => s.pushSnapshot);
  const pushActivity = useHumanStateStore((s) => s.pushActivity);
  const startSession = useHumanStateStore((s) => s.startSession);
  const endSession = useHumanStateStore((s) => s.endSession);
  const addSessionRecord = useSessionHistoryStore((s) => s.addSession);
  const aiSensitivity = useSystemStore((s) => s.aiSensitivity);
  const notificationsEnabled = useSystemStore((s) => s.notificationsEnabled);
  const profile = SENSITIVITY_PROFILES[aiSensitivity];

  const sessionStartedAtRef = useRef<number | null>(null);
  const lastPushRef = useRef(0);
  const focusStreakStartRef = useRef<number | null>(null);
  const lastFocusMilestoneRef = useRef(0);
  const distractedSinceRef = useRef<number | null>(null);
  const distractionFlaggedRef = useRef(false);
  const fatigueFlaggedRef = useRef(false);
  const lastEmotionLabelRef = useRef<string | null>(null);

  const resetLocalTracking = useCallback(() => {
    lastPushRef.current = 0;
    focusStreakStartRef.current = null;
    lastFocusMilestoneRef.current = 0;
    distractedSinceRef.current = null;
    distractionFlaggedRef.current = false;
    fatigueFlaggedRef.current = false;
    lastEmotionLabelRef.current = null;
  }, []);

  useEffect(() => {
    if (active) {
      engineRef.current?.reset();
      resetLocalTracking();
      sessionStartedAtRef.current = Date.now();
      startSession();
    } else {
      // Archive the just-completed session before clearing its start
      // marker. Reads humanStateStore.getState() directly (a one-off
      // read, not a subscription) since this only needs the data at the
      // moment the session ends, not on every change.
      if (sessionStartedAtRef.current !== null) {
        const { history } = useHumanStateStore.getState();
        const record = summarizeSession(history, sessionStartedAtRef.current, Date.now());
        if (record) addSessionRecord(record);
        sessionStartedAtRef.current = null;
      }
      endSession();
    }
  }, [active, startSession, endSession, resetLocalTracking, addSessionRecord]);

  const handleFrame = useCallback(
    (landmarks: NormalizedLandmark[] | null, blendshapes: Category[] | null, timestampMs: number) => {
      const engine = engineRef.current;
      if (!engine) return;
      const snapshot = engine.process(landmarks, blendshapes, timestampMs);

      const maybePushActivity: typeof pushActivity = (entry) => {
        if (notificationsEnabled) pushActivity(entry);
      };

      // Focus streak: fires a positive note every N continuous minutes above threshold.
      if (snapshot.focus > profile.focusStreakThreshold) {
        if (focusStreakStartRef.current === null) focusStreakStartRef.current = timestampMs;
        const streakMs = timestampMs - focusStreakStartRef.current;
        if (streakMs - lastFocusMilestoneRef.current > FOCUS_MILESTONE_MS) {
          lastFocusMilestoneRef.current = streakMs;
          const minutes = Math.round(streakMs / 60_000);
          maybePushActivity({
            message: `You've maintained focus for ${minutes} minute${minutes === 1 ? '' : 's'}.`,
            tone: 'positive',
          });
        }
      } else {
        focusStreakStartRef.current = null;
        lastFocusMilestoneRef.current = 0;
      }

      // Distraction: sustained low attention while a face is still visible.
      if (snapshot.faceDetected && snapshot.attention < profile.distractionThreshold) {
        if (distractedSinceRef.current === null) distractedSinceRef.current = timestampMs;
        if (
          !distractionFlaggedRef.current &&
          timestampMs - distractedSinceRef.current > profile.distractionSustainMs
        ) {
          distractionFlaggedRef.current = true;
          maybePushActivity({
            message: 'You appear distracted — your gaze has drifted from the screen.',
            tone: 'warning',
          });
        }
      } else {
        distractedSinceRef.current = null;
        distractionFlaggedRef.current = false;
      }

      // Fatigue: rising-edge threshold crossing, with hysteresis before it can refire.
      if (snapshot.fatigue > profile.fatigueThreshold && !fatigueFlaggedRef.current) {
        fatigueFlaggedRef.current = true;
        maybePushActivity({
          message: 'Your blink pattern indicates fatigue. Consider a short break.',
          tone: 'warning',
        });
      } else if (snapshot.fatigue < profile.fatigueThreshold - FATIGUE_RESET_MARGIN) {
        fatigueFlaggedRef.current = false;
      }

      // Expression transitions worth a passive note (only on confident, changed labels).
      if (
        snapshot.emotion.label !== lastEmotionLabelRef.current &&
        snapshot.emotion.confidence > profile.emotionConfidenceThreshold
      ) {
        if (snapshot.emotion.label === 'stressed') {
          maybePushActivity({
            message: 'Your brow looks more furrowed than usual — a sign of tension.',
            tone: 'warning',
          });
        } else if (snapshot.emotion.label === 'happy') {
          maybePushActivity({ message: 'You seem to be in good spirits.', tone: 'positive' });
        }
      }
      lastEmotionLabelRef.current = snapshot.emotion.label;

      // Throttled push of the full snapshot for the metrics UI / history charts.
      // Unlike activity messages, this always runs regardless of the
      // notifications setting — metrics/charts are a pull ("look at your
      // data"), not a push ("we're telling you something"), so they stay
      // on even with proactive notifications turned off.
      if (timestampMs - lastPushRef.current > SNAPSHOT_PUSH_INTERVAL_MS) {
        lastPushRef.current = timestampMs;
        pushSnapshot(snapshot);
      }
    },
    [pushActivity, pushSnapshot, notificationsEnabled, profile]
  );

  return { handleFrame };
}
