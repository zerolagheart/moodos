import { useNavigate } from 'react-router-dom';
import { ScanFace, LineChart, Bot, Camera } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { motion } from 'framer-motion';

const ACTIONS = [
  {
    to: '/human-state',
    label: 'Start Session',
    description: 'Begin live human state tracking',
    icon: ScanFace,
    glow: 'cyan' as const,
  },
  {
    to: '/camera',
    label: 'Open Camera',
    description: 'Live feed with face HUD',
    icon: Camera,
    glow: 'cyan' as const,
  },
  {
    to: '/analytics',
    label: 'View Analytics',
    description: 'Focus, fatigue & emotion trends',
    icon: LineChart,
    glow: 'emerald' as const,
  },
  {
    to: '/assistant',
    label: 'Ask Assistant',
    description: 'Context-aware AI insights',
    icon: Bot,
    glow: 'emerald' as const,
  },
];

/**
 * Grid of quick-action tiles. Each tile is a full nav target rather than
 * a modal/popover — MoodOS's IA keeps every major feature one tap away
 * from Home by design.
 */
export function QuickActions() {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-2 gap-3">
      {ACTIONS.map((action, i) => (
        <motion.div
          key={action.to}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 + i * 0.06, type: 'spring', stiffness: 260, damping: 22 }}
        >
          <GlassCard
            glow={action.glow}
            compact
            static
            onClick={() => navigate(action.to)}
            className="cursor-pointer group flex flex-col gap-2 h-full"
            role="button"
            tabIndex={0}
            onKeyDown={(e: React.KeyboardEvent) => {
              if (e.key === 'Enter' || e.key === ' ') navigate(action.to);
            }}
          >
            <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-cyan-400/10 text-cyan-300 group-hover:bg-cyan-400/20 transition-colors">
              <action.icon size={17} strokeWidth={2} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-100">{action.label}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{action.description}</p>
            </div>
          </GlassCard>
        </motion.div>
      ))}
    </div>
  );
}
