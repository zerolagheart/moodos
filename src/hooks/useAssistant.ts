import { useCallback, useRef } from 'react';
import { useAssistantStore } from '@/store/assistantStore';
import { useHumanStateStore } from '@/store/humanStateStore';
import { useSessionHistoryStore } from '@/store/sessionHistoryStore';
import { localResponder } from '@/services/assistant/localResponder';
import { streamText } from '@/services/assistant/streamText';
import type { AssistantResponder } from '@/services/assistant/types';

// Single swap point: pass a different AssistantResponder implementation
// here (e.g. one backed by a real LLM API) to change the assistant's
// brain without touching any component or store code.
const responder: AssistantResponder = localResponder;

const THINKING_DELAY_MS = 300;

export function useAssistant(onReplyComplete?: (fullText: string) => void) {
  const addUserMessage = useAssistantStore((s) => s.addUserMessage);
  const addAssistantPlaceholder = useAssistantStore((s) => s.addAssistantPlaceholder);
  const updateAssistantMessage = useAssistantStore((s) => s.updateAssistantMessage);
  const finishAssistantMessage = useAssistantStore((s) => s.finishAssistantMessage);
  const setStreaming = useAssistantStore((s) => s.setStreaming);

  const cancelStreamRef = useRef<(() => void) | null>(null);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      // A new message supersedes any reply still streaming in.
      cancelStreamRef.current?.();

      addUserMessage(trimmed);

      const { current, sessionStartedAt, activityFeed } = useHumanStateStore.getState();
      const { sessions } = useSessionHistoryStore.getState();

      const context = {
        current,
        sessionStartedAt,
        recentActivity: activityFeed.slice(0, 5),
        recentSessions: sessions.slice(0, 10),
      };

      setStreaming(true);
      const placeholderId = addAssistantPlaceholder();

      const reply = await Promise.resolve(responder.respond(trimmed, context));

      // Small "thinking" delay so the typing indicator (shown while the
      // placeholder's content is still empty) reads naturally rather than
      // flashing instantly into a wall of text.
      await new Promise((resolve) => setTimeout(resolve, THINKING_DELAY_MS));

      cancelStreamRef.current = streamText(
        reply,
        (partial) => updateAssistantMessage(placeholderId, partial),
        () => {
          finishAssistantMessage(placeholderId);
          setStreaming(false);
          cancelStreamRef.current = null;
          onReplyComplete?.(reply);
        }
      );
    },
    [
      addUserMessage,
      addAssistantPlaceholder,
      updateAssistantMessage,
      finishAssistantMessage,
      setStreaming,
      onReplyComplete,
    ]
  );

  return { sendMessage };
}
