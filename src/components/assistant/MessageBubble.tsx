import { motion } from 'framer-motion';
import { Bot, User } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { ChatMessage } from '@/services/assistant/types';

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex items-end gap-2', isUser && 'flex-row-reverse')}
    >
      <div
        className={cn(
          'h-7 w-7 rounded-full flex items-center justify-center shrink-0',
          isUser ? 'bg-white/10 text-slate-300' : 'bg-cyan-400/15 text-cyan-300'
        )}
      >
        {isUser ? <User size={13} /> : <Bot size={13} />}
      </div>
      <div
        className={cn(
          'max-w-[75%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
          isUser
            ? 'bg-cyan-400/10 border border-cyan-400/20 text-slate-100 rounded-br-sm'
            : 'glass-panel rounded-bl-sm text-slate-200'
        )}
      >
        {message.content ? (
          <>
            {message.content}
            {message.isStreaming && (
              <span className="inline-block w-1 h-3.5 bg-cyan-400 ml-0.5 align-middle animate-pulse" />
            )}
          </>
        ) : message.isStreaming ? (
          <TypingDots />
        ) : null}
      </div>
    </motion.div>
  );
}

function TypingDots() {
  return (
    <span className="flex items-center gap-1 py-0.5">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-slate-400"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  );
}
