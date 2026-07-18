/**
 * Fixed gradient scrim across the very top of the viewport, sitting
 * above scrolling page content but below the Header's nav pill.
 *
 * The Header is a small centered pill (`top-4`, not full-width), so as
 * page content scrolls up, it's briefly visible in the gaps around that
 * pill — above it, and to its left/right — right before it exits the
 * viewport. Because that content (e.g. a GlassCard's tinted background)
 * is a different shade than the page background, this reads as a
 * jarring "background color changing" flash rather than a smooth
 * scroll. This scrim fades that content into the same base background
 * color first, so nothing abruptly appears/disappears at the viewport's
 * top edge.
 */
export function TopScrim() {
  return (
    <div
      className="fixed top-0 inset-x-0 h-28 z-40 pointer-events-none"
      style={{
        background: 'linear-gradient(to bottom, #04060c 0%, #04060c 40%, transparent 100%)',
      }}
      aria-hidden="true"
    />
  );
}