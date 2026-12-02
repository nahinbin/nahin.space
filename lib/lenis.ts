import type Lenis from "lenis";

// The one Lenis instance (null under reduced motion), shared so other
// components can pause scrolling or jump without a second smooth-scroller.
let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function getLenis(): Lenis | null {
  return instance;
}

/** Jump instantly to an element (or the top), even while scrolling is paused. */
export function jumpTo(target: HTMLElement | null) {
  const lenis = instance;
  if (lenis) {
    lenis.scrollTo(target ?? 0, { immediate: true, force: true });
  } else if (target) {
    target.scrollIntoView({ block: "start" });
  } else {
    window.scrollTo(0, 0);
  }
}
