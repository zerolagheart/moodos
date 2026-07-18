import { Palette, Check } from 'lucide-react';
import { SettingsSection } from './SettingsSection';
import { useSystemStore, type AccentColor } from '@/store/systemStore';
import { cn } from '@/lib/cn';

const ACCENT_SWATCHES: { value: AccentColor; label: string; className: string }[] = [
  { value: 'cyan', label: 'Cyan', className: 'bg-cyan-400' },
  { value: 'emerald', label: 'Emerald', className: 'bg-emerald-400' },
  { value: 'violet', label: 'Violet', className: 'bg-violet-400' },
  { value: 'amber', label: 'Amber', className: 'bg-amber-400' },
];

/**
 * Accent color picker. Scoped to MoodOS's ambient chrome (mouse glow,
 * grid lines, scrollbar) rather than a full app-wide re-skin — see
 * hooks/useApplyAccentTheme.ts for why. The dark, glassmorphic base
 * theme itself isn't user-toggleable; it's the whole design language.
 */
export function ThemeSetting() {
  const accentColor = useSystemStore((s) => s.accentColor);
  const setAccentColor = useSystemStore((s) => s.setAccentColor);

  return (
    <SettingsSection
      icon={<Palette size={16} strokeWidth={1.75} />}
      title="Theme"
      description="Accent color for MoodOS's ambient glow and grid lines."
    >
      <div className="flex items-center gap-3">
        {ACCENT_SWATCHES.map((swatch) => (
          <button
            key={swatch.value}
            onClick={() => setAccentColor(swatch.value)}
            aria-label={swatch.label}
            className={cn(
              'h-9 w-9 rounded-full flex items-center justify-center transition-transform focus-ring',
              swatch.className,
              accentColor === swatch.value ? 'scale-110 ring-2 ring-white/40 ring-offset-2 ring-offset-space-900' : 'hover:scale-105'
            )}
          >
            {accentColor === swatch.value && <Check size={14} className="text-space-950" strokeWidth={3} />}
          </button>
        ))}
      </div>
    </SettingsSection>
  );
}
