import type { AssistantContext, AssistantResponder } from './types';

function pct(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function formatMinutes(ms: number): string {
  const minutes = Math.max(0, Math.round(ms / 60_000));
  return `${minutes} minute${minutes === 1 ? '' : 's'}`;
}

const TIPS = [
  "Try the 20-20-20 rule: every 20 minutes, look at something 20 feet away for 20 seconds.",
  "A short walk or stretch can reset both focus and posture.",
  "Make sure your face is well-lit and roughly at eye level with the camera for the most accurate tracking.",
  "Sipping water regularly helps more with sustained focus than it gets credit for.",
  "If your mind is wandering, try naming out loud what you're about to work on next — it re-anchors attention.",
];

function pickTip(seed: number): string {
  return TIPS[Math.abs(seed) % TIPS.length];
}

/**
 * Local, rule-based assistant — no external API calls, consistent with
 * the rest of MoodOS's on-device-first design. It answers using the same
 * humanStateStore/sessionHistoryStore data already visible elsewhere in
 * the app, rather than inventing anything.
 *
 * Intent matching is deliberately simple keyword/regex matching rather
 * than anything resembling free-form generation: this is explicitly NOT
 * trying to pass as a general-purpose LLM, so its capabilities should
 * stay legible and predictable rather than open-ended.
 */
export const localResponder: AssistantResponder = {
  respond(userMessage, context): string {
    const text = userMessage.toLowerCase();
    const { current, sessionStartedAt, recentActivity, recentSessions } = context;

    if (!current || !sessionStartedAt) {
      if (/tip|advice|help|suggest/.test(text)) {
        return `${pickTip(Date.now())} Start a session on the Human State page and I can tailor suggestions to how you're actually doing.`;
      }
      return "I don't have a live session to look at right now — head to the Human State page and start the camera, and I can tell you how you're doing in real time.";
    }

    if (/how (am i|.*doing)|status|current state/.test(text)) {
      return `Right now: focus ${pct(current.focus)}, fatigue ${pct(current.fatigue)}, and your expression reads ${current.emotion.label}. You've been in this session for ${formatMinutes(Date.now() - sessionStartedAt)}.`;
    }

    if (/focus/.test(text)) {
      if (current.focus > 0.7) return `You're holding solid focus — ${pct(current.focus)} right now. Keep it up.`;
      if (current.focus < 0.4) return `Focus is reading a bit low right now (${pct(current.focus)}). Might be worth a short break or clearing distractions from view of the camera.`;
      return `Focus is at ${pct(current.focus)} — steady, nothing alarming.`;
    }

    if (/tired|fatigue|sleepy|energy/.test(text)) {
      if (current.fatigue > 0.6) {
        return `Fatigue is elevated (${pct(current.fatigue)}) — your blink pattern suggests you could use a break.`;
      }
      return `Fatigue looks manageable right now, at ${pct(current.fatigue)}.`;
    }

    if (/mood|emotion|feel/.test(text)) {
      return `Your expression is currently reading as ${current.emotion.label} (${pct(current.emotion.confidence)} confidence). Take that as a loose read on your expression, not a diagnosis.`;
    }

    if (/how long|duration|session/.test(text)) {
      return `This session has been running for ${formatMinutes(Date.now() - sessionStartedAt)}.`;
    }

    if (/tip|advice|help|suggest/.test(text)) {
      if (current.fatigue > 0.55) {
        return "Given your fatigue is a bit elevated, I'd suggest a short break — even 2-3 minutes away from the screen helps.";
      }
      if (current.focus < 0.4) return pickTip(recentActivity.length);
      return `You're doing fine — here's a tip anyway: ${pickTip(recentSessions.length)}`;
    }

    if (/\b(hi|hello|hey)\b/.test(text)) {
      return "Hey — I'm watching your session data live. Ask me how you're doing, or ask for a tip.";
    }

    // Fallback: surface the most recent activity-feed observation, if any, rather than a flat "I don't understand."
    if (recentActivity.length > 0) {
      return `I don't have a specific answer for that, but here's my latest read: "${recentActivity[0].message}" You can also ask things like "how's my focus?" or "any tips?"`;
    }

    return "I'm not sure how to answer that yet — I can tell you about your current focus, fatigue, mood, or session length, or give you a tip.";
  },
};
