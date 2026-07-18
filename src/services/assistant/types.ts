import type { HumanStateSnapshot, AIActivityEntry, SessionRecord } from '@/types/human';

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: number;
  /** True while this assistant message is still being streamed in. */
  isStreaming?: boolean;
}

/** Live app state handed to the responder so replies can be context-aware. */
export interface AssistantContext {
  current: HumanStateSnapshot | null;
  sessionStartedAt: number | null;
  recentActivity: AIActivityEntry[];
  recentSessions: SessionRecord[];
}

/**
 * Pluggable response engine. `localResponder.ts` satisfies this interface
 * today with a rule-based, fully on-device implementation. Swapping in a
 * real LLM backend later means implementing this same interface and
 * changing one call site (hooks/useAssistant.ts) — no UI or store code
 * needs to change.
 */
export interface AssistantResponder {
  respond(userMessage: string, context: AssistantContext): Promise<string> | string;
}
