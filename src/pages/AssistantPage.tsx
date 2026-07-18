import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Trash2 } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { ChatWindow } from '@/components/assistant/ChatWindow';
import { ChatInput } from '@/components/assistant/ChatInput';
import { SuggestedPrompts } from '@/components/assistant/SuggestedPrompts';
import { useAssistant } from '@/hooks/useAssistant';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { useAssistantStore } from '@/store/assistantStore';

/**
 * Runs entirely on-device against live humanStateStore/sessionHistoryStore
 * data via the local rule-based responder (services/assistant/localResponder.ts)
 * — no external API calls. See services/assistant/types.ts for the
 * pluggable interface this is built against.
 */
export function AssistantPage() {
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(false);
  const { isSupported: isVoiceOutputSupported, speak } = useSpeechSynthesis();
  const clear = useAssistantStore((s) => s.clear);
  const isStreaming = useAssistantStore((s) => s.isStreaming);

  const { sendMessage } = useAssistant((fullText) => {
    if (voiceOutputEnabled) speak(fullText);
  });

  return (
    <div className="min-h-screen px-4 pt-28 pb-16">
      <div className="max-w-2xl mx-auto flex flex-col gap-6 h-[calc(100vh-9rem)]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="flex items-start justify-between gap-4"
        >
          <div className="flex flex-col gap-1">
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-400/80">
              Stage 5
            </span>
            <h1 className="text-2xl font-semibold text-slate-50">AI Assistant</h1>
            <p className="text-sm text-slate-400 max-w-md">
              Runs entirely on-device against your live session data — no external API calls.
            </p>
          </div>
          <button
            onClick={clear}
            className="h-8 w-8 rounded-full flex items-center justify-center bg-white/5 text-slate-500 hover:text-red-300 transition-colors focus-ring shrink-0"
            aria-label="Clear conversation"
          >
            <Trash2 size={14} />
          </button>
        </motion.div>

        <GlassCard glow="cyan" static className="flex-1 flex flex-col overflow-hidden p-4">
          <div className="flex items-center gap-2 pb-3 mb-1 border-b border-white/5">
            <div className="h-7 w-7 rounded-full bg-cyan-400/15 flex items-center justify-center text-cyan-300">
              <Bot size={14} />
            </div>
            <span className="text-xs font-medium text-slate-300">MoodOS Assistant</span>
          </div>

          <ChatWindow />
          <SuggestedPrompts onSelect={sendMessage} />
          <ChatInput
            onSend={sendMessage}
            disabled={isStreaming}
            voiceOutputEnabled={voiceOutputEnabled}
            onToggleVoiceOutput={() => setVoiceOutputEnabled((v) => !v)}
            isVoiceOutputSupported={isVoiceOutputSupported}
          />
        </GlassCard>
      </div>
    </div>
  );
}
