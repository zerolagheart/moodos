import { useEffect } from 'react';
import { useSystemStore, type AccentColor } from '@/store/systemStore';

// RGB triplets matching each accent's Tailwind ~400 shade, kept in sync
// manually since these feed a CSS custom property rather than a Tailwind
// class (Tailwind can't generate classes from a runtime-chosen value).
const ACCENT_RGB: Record<AccentColor, string> = {
  cyan: '56, 189, 248',
  emerald: '52, 211, 153',
  violet: '167, 139, 250',
  amber: '251, 191, 36',
};

/**
 * Applies systemStore.accentColor to a `--accent-rgb` CSS variable on the
 * document root. Intentionally scoped to the ambient background layer
 * (MouseLight, GridOverlay) and a handful of boot/settings UI elements
 * that already read the variable — NOT a full app-wide re-theme.
 *
 * Retrofitting every hardcoded `cyan-400`/`cyan-500` Tailwind class across
 * every card, icon, and button built in Stages 1-5 into CSS-variable-based
 * arbitrary values would be a large, risky cross-cutting change better
 * done as its own deliberate pass (introducing a proper design-token
 * layer) rather than folded into Settings. This gives Theme a real,
 * visible effect today without that risk.
 */
export function useApplyAccentTheme() {
  const accentColor = useSystemStore((s) => s.accentColor);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent-rgb', ACCENT_RGB[accentColor]);
  }, [accentColor]);
}
