import { cancelFrame, frame } from "framer-motion";
import Lenis from "lenis";
import { useEffect } from "react";
import { useReducedMotion } from "../hooks/useStudioUtils";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/**
 * Inertial scrolling, driven from Framer Motion's own frame loop so Lenis and
 * every scroll-linked transform are measured and written in the same tick.
 * Running them on two separate rAF loops is what makes parallax look like it
 * lags a frame behind the page.
 *
 * `lerp` (not `duration`) keeps the easing velocity-based: it tracks the wheel
 * instead of replaying a fixed-length animation per notch, which is what reads
 * as weight rather than delay.
 */
export function useSmoothScroll(): void {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      smoothWheel: true,
      // Native momentum on touch already feels right; syncing it adds lag.
      syncTouch: false,
      touchMultiplier: 1.4,
      overscroll: false,
      autoRaf: false,
    });

    window.__lenis = lenis;
    // Held still while the opening preloader is up; it starts it again.
    if (document.documentElement.classList.contains("wm-lock")) lenis.stop();

    const update = (data: { timestamp: number }) => {
      lenis.raf(data.timestamp);
    };

    // `true` keeps this callback running every frame rather than once.
    frame.update(update, true);

    return () => {
      cancelFrame(update);
      lenis.destroy();
      delete window.__lenis;
    };
  }, [reducedMotion]);
}
