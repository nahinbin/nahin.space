/**
 * Static film-grain overlay. A tiny inline SVG noise tile, fixed over the
 * whole viewport at ~5% opacity. Static on purpose: animated grain costs
 * repaints every frame for very little gain. Also helps dither banding in
 * the dark background gradient.
 */
export default function Grain() {
  return (
    <div
      aria-hidden="true"
      className="grain pointer-events-none fixed inset-0 z-[100]"
    />
  );
}
