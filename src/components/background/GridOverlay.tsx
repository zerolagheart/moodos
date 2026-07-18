/**
 * Faint animated grid — the "operating system substrate" cue. Sits above
 * the aurora but below all content, masked with a radial fade so it
 * recedes at the viewport edges instead of tiling harshly to the corners.
 */
export function GridOverlay() {
  return (
    <div
      className="fixed inset-0 -z-20 opacity-[0.07] animate-grid-shift"
      style={{
        backgroundImage:
          'linear-gradient(rgba(var(--accent-rgb), 0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(var(--accent-rgb), 0.5) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
        maskImage: 'radial-gradient(ellipse 70% 70% at 50% 40%, black 40%, transparent 100%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 70% 70% at 50% 40%, black 40%, transparent 100%)',
      }}
      aria-hidden="true"
    />
  );
}
