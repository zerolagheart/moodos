const PROMPTS = [
  'How am I doing?',
  'Any tips for me?',
  'How long have I been in this session?',
  "What's my mood right now?",
];

interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void;
}

export function SuggestedPrompts({ onSelect }: SuggestedPromptsProps) {
  return (
    <div className="flex flex-wrap gap-2 px-1 pb-2">
      {PROMPTS.map((prompt) => (
        <button
          key={prompt}
          onClick={() => onSelect(prompt)}
          className="text-xs rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-slate-400 hover:text-cyan-300 hover:border-cyan-400/30 transition-colors focus-ring"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
