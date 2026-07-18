import type { ReactNode } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';

interface SettingsSectionProps {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}

/** Consistent section shell — icon, title, description, then the control(s) — used by every settings card. */
export function SettingsSection({ icon, title, description, children }: SettingsSectionProps) {
  return (
    <GlassCard glow="cyan">
      <div className="flex items-start gap-3 mb-4">
        <div className="h-9 w-9 rounded-xl bg-cyan-400/10 flex items-center justify-center text-cyan-300 shrink-0">
          {icon}
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
          <p className="text-xs text-slate-400 mt-0.5">{description}</p>
        </div>
      </div>
      {children}
    </GlassCard>
  );
}
