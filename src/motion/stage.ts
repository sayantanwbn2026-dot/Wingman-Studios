import { useSyncExternalStore } from "react";

/* Whether the opening preloader has lifted. The preloader is painted by the
   page's own HTML (index.html) before any JavaScript runs; `wm-boot` on <html>
   means it is still up. Entrance animations and the hero slideshow wait for
   it, so they play for the visitor instead of under the cover. */

let preloaded =
  typeof document === "undefined" || !document.documentElement.classList.contains("wm-boot");
const listeners = new Set<() => void>();

export function markPreloaded() {
  if (preloaded) return;
  preloaded = true;
  listeners.forEach((l) => l());
}

export const isPreloaded = () => preloaded;

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const usePreloaded = () =>
  useSyncExternalStore(
    subscribe,
    () => preloaded,
    () => true
  );
