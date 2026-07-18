import { useState, type FormEvent } from 'react';
import { Send, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  voiceOutputEnabled: boolean;
  onToggleVoiceOutput: () => void;
  isVoiceOutputSupported: boolean;
}

export function ChatInput({
  onSend,
  disabled,
  voiceOutputEnabled,
  onToggleVoiceOutput,
  isVoiceOutputSupported,
}: ChatInputProps) {
  const [value, setValue] = useState('');
  const { isSupported: isMicSupported, isListening, start, stop } = useSpeechRecognition(
    (transcript) => setValue(transcript)
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 p-1">
      {isMicSupported && (
        <button
          type="button"
          onClick={() => (isListening ? stop() : start())}
          className={cn(
            'h-9 w-9 shrink-0 rounded-full flex items-center justify-center transition-colors focus-ring',
            isListening
              ? 'bg-red-500/15 text-red-300 animate-pulse'
              : 'bg-white/5 text-slate-400 hover:text-cyan-300'
          )}
          aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
        >
          {isListening ? <MicOff size={15} /> : <Mic size={15} />}
        </button>
      )}

      {isVoiceOutputSupported && (
        <button
          type="button"
          onClick={onToggleVoiceOutput}
          className={cn(
            'h-9 w-9 shrink-0 rounded-full flex items-center justify-center transition-colors focus-ring',
            voiceOutputEnabled
              ? 'bg-cyan-400/15 text-cyan-300'
              : 'bg-white/5 text-slate-400 hover:text-slate-300'
          )}
          aria-label={voiceOutputEnabled ? 'Disable spoken replies' : 'Enable spoken replies'}
        >
          {voiceOutputEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
      )}

      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={isListening ? 'Listening…' : 'Ask MoodOS anything…'}
        className="flex-1 min-w-0 rounded-full bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus-ring"
      />

      <button
        type="submit"
        disabled={!value.trim() || disabled}
        className="h-9 w-9 shrink-0 rounded-full flex items-center justify-center bg-cyan-400/15 text-cyan-300 hover:bg-cyan-400/25 disabled:opacity-30 disabled:cursor-not-allowed transition-colors focus-ring"
        aria-label="Send message"
      >
        <Send size={15} />
      </button>
    </form>
  );
}
