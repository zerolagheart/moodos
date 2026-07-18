import { useEffect, useRef } from 'react';

/**
 * A soft radial glow that follows the pointer, giving the whole OS a sense
 * of ambient responsiveness (echoes the Arc Browser / Vision Pro "light
 * follows attention" feel). Position is written directly to a CSS custom
 * property via a ref so mouse movement never triggers React re-renders.
 */
export function MouseLight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleMove = (e: MouseEvent) => {
      el.style.setProperty('--mx', `${e.clientX}px`);
      el.style.setProperty('--my', `${e.clientY}px`);
    };

    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return (
    <div
      ref={ref}
      className="fixed inset-0 -z-10 pointer-events-none transition-opacity duration-500"
      style={
        {
          '--mx': '50vw',
          '--my': '50vh',
          background:
            'radial-gradient(600px circle at var(--mx) var(--my), rgba(var(--accent-rgb), 0.06), transparent 70%)',
        } as React.CSSProperties
      }
      aria-hidden="true"
    />
  );
}
