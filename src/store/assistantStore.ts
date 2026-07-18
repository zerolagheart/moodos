import { create } from 'zustand';
import type { ChatMessage } from '@/services/assistant/types';

interface AssistantState {
  messages: ChatMessage[];
  isStreaming: boolean;
  addUserMessage: (content: string) => void;
  addAssistantPlaceholder: () => string;
  updateAssistantMessage: (id: string, content: string) => void;
  finishAssistantMessage: (id: string) => void;
  setStreaming: (value: boolean) => void;
  clear: () => void;
}

function randomId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export const useAssistantStore = create<AssistantState>((set) => ({
  messages: [],
  isStreaming: false,

  addUserMessage: (content) =>
    set((s) => ({
      messages: [
        ...s.messages,
        { id: randomId('u'), role: 'user', content, timestamp: Date.now() },
      ],
    })),

  addAssistantPlaceholder: () => {
    const id = randomId('a');
    set((s) => ({
      messages: [
        ...s.messages,
        { id, role: 'assistant', content: '', timestamp: Date.now(), isStreaming: true },
      ],
    }));
    return id;
  },

  updateAssistantMessage: (id, content) =>
    set((s) => ({
      messages: s.messages.map((m) => (m.id === id ? { ...m, content } : m)),
    })),

  finishAssistantMessage: (id) =>
    set((s) => ({
      messages: s.messages.map((m) => (m.id === id ? { ...m, isStreaming: false } : m)),
    })),

  setStreaming: (value) => set({ isStreaming: value }),

  clear: () => set({ messages: [], isStreaming: false }),
}));
