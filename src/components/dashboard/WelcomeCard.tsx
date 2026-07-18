import { GlassCard } from '@/components/ui/GlassCard';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return 'Still up';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Primary greeting card on the Home dashboard. Deliberately doesn't
 * hardcode a username — MoodOS has no auth/profile system yet, so it
 * greets by time-of-day only until a real identity concept is designed.
 */
export function WelcomeCard() {
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <GlassCard glow="cyan" className="flex flex-col gap-1.5">
      <span className="text-xs font-medium uppercase tracking-widest text-cyan-400/80">
        {today}
      </span>
      <h1 className="text-2xl font-semibold text-slate-50">
        {getGreeting()}. <span className="text-gradient-cyan">MoodOS is online.</span>
      </h1>
      <p className="text-sm text-slate-400 max-w-md">
        Your ambient state engine is idle. Start a session from Human State to begin
        live tracking of focus, fatigue, and emotion.
      </p>
    </GlassCard>
  );
}
