// Shared motion constants so every reveal feels like the same hand made it.
// Ease-out only, 0.6–0.9s. Nothing snappy or bouncy.

export const EASE = "power3.out"; // GSAP equivalent of --ease-out-soft
export const EASE_EXPO = "expo.out";

export const DURATION = {
  short: 0.6,
  base: 0.8,
  long: 0.9,
} as const;

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}
