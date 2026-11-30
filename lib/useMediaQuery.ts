"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Live media-query match. Returns null during SSR/prerender so callers can
 * wait for the real value instead of guessing (e.g. before mounting WebGL).
 */
export function useMediaQuery(query: string): boolean | null {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => null,
  );
}
