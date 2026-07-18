import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: () => void;
  label: string;
}

export function ToggleSwitch({ checked, onChange, label }: ToggleSwitchProps) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        'relative h-6 w-11 rounded-full transition-colors focus-ring shrink-0',
        checked ? 'bg-cyan-400/40' : 'bg-white/10'
      )}
    >
      <motion.span
        className={cn(
          'absolute top-0.5 h-5 w-5 rounded-full',
          checked ? 'bg-cyan-300' : 'bg-slate-400'
        )}
        animate={{ left: checked ? 22 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
      />
    </button>
  );
}
