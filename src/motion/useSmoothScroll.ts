import { cancelFrame, frame } from "framer-motion";
import type Lenis from "lenis";
import { useEffect } from "react";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { TOUCH } from "./device";
import { createNativeScroll, type PageScroller } from "./nativeScroll";

declare global {
  interface Window {
    __lenis?: PageScroller;
  }
}

/* Only computers with a mouse need the wheel scroller, so phones never fetch
   it. main.tsx has it ready before the first render. */
let LenisClass: typeof Lenis | null = null;
export const loadWheelScroll = () =>
  import("lenis").then((m) => {
    LenisClass = m.default;
  });

/**
 * Inertial scrolling for mouse and trackpad, driven from Framer Motion's own
 * frame loop so Lenis and every scroll-linked transform are measured and
 * written in the same tick. Running them on two separate rAF loops is what
 * makes parallax look like it lags a frame behind the page.
 *
 * `lerp` (not `duration`) keeps the easing velocity-based: it tracks the wheel
 * instead of replaying a fixed-length animation per notch, which is what reads
 * as weight rather than delay.
 *
 * The loop only runs while there is something to move: half a second after the
 * page comes to rest it sleeps until the next wheel turn or link. Phones keep
 * their native scrolling (see nativeScroll).
 */
export function useSmoothScroll(): void {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const held = document.documentElement.classList.contains("wm-lock");

    if (TOUCH) {
      const native = createNativeScroll();
      window.__lenis = native;
      if (held) native.stop();
      return () => {
        native.destroy();
        delete window.__lenis;
      };
    }

    if (!LenisClass) return; // It didn't arrive: the browser's own scrolling.

    let running = false;
    let still = 0;
    let last = 0;
    let lenis: Lenis | null = null;

    const tick = ({ timestamp }: { timestamp: number }) => {
      last = Math.max(last, timestamp);
      lenis?.raf(last);
      if (lenis?.isScrolling) still = 0;
      else if (++still > 30) {
        running = false;
        cancelFrame(tick);
      }
    };
    const wake = () => {
      still = 0;
      if (running || !lenis) return;
      running = true;
      // Bring its clock up to date first, or the nap would count as one step.
      last = performance.now();
      lenis.raf(last);
      frame.update(tick, true);
    };
    // Registered before Lenis's own listener, so the clock is right by then.
    const opts = { capture: true, passive: true } as const;
    window.addEventListener("wheel", wake, opts);

    lenis = new LenisClass({
      lerp: 0.1,
      wheelMultiplier: 1,
      smoothWheel: true,
      // Native momentum on touch already feels right; syncing it adds lag.
      syncTouch: false,
      touchMultiplier: 1.4,
      overscroll: false,
      autoRaf: false,
    });
    const scrollTo = lenis.scrollTo.bind(lenis);
    lenis.scrollTo = (...args: Parameters<Lenis["scrollTo"]>) => {
      wake();
      return scrollTo(...args);
    };

    window.__lenis = lenis;
    // Held still while the opening preloader is up; it starts it again.
    if (held) lenis.stop();

    return () => {
      window.removeEventListener("wheel", wake, opts);
      cancelFrame(tick);
      lenis?.destroy();
      delete window.__lenis;
    };
  }, [reducedMotion]);
}
