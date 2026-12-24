import type Lenis from "lenis";

/** What the site needs from whatever moves the page. */
export type PageScroller = Pick<Lenis, "scrollTo" | "stop" | "start" | "resize">;

type Options = NonNullable<Parameters<Lenis["scrollTo"]>[1]>;

/**
 * Touch screens keep the phone's own scrolling. Lenis listens to every touch
 * in a way that makes the browser wait for the page before it may move, so
 * phones get this instead: the same few controls, no touch listeners, and no
 * work at all while nobody is asking for anything.
 */
export function createNativeScroll(): PageScroller & { destroy: () => void } {
  const root = document.documentElement;
  let stopped = false;
  let raf = 0;
  root.classList.add("lenis");

  const cancel = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  // Paused (menu, opening): hold the page still, but let panels scroll.
  const hold = (e: TouchEvent) => {
    const scrolls = (n: EventTarget) =>
      n instanceof Element && (n.hasAttribute("data-lenis-prevent") || n.hasAttribute("data-lenis-prevent-touch"));
    if (e.composedPath().some(scrolls)) return;
    if (e.cancelable) e.preventDefault();
  };

  return {
    scrollTo(target, options: Options = {}) {
      if (stopped && !options.force) return;
      const el =
        typeof target === "string"
          ? document.querySelector<HTMLElement>(target)
          : target instanceof HTMLElement
            ? target
            : null;
      if (!el && typeof target !== "number") return;
      const limit = Math.max(0, root.scrollHeight - root.clientHeight);
      const margin = el ? parseFloat(getComputedStyle(el).scrollMarginTop) || 0 : 0;
      const raw = el ? el.getBoundingClientRect().top + window.scrollY - margin : (target as number);
      const to = Math.max(0, Math.min(limit, raw + (options.offset ?? 0)));
      cancel();
      if (options.immediate) {
        window.scrollTo({ top: to, behavior: "instant" as ScrollBehavior });
        return;
      }
      // Timed glides (the locked process) are stepped here; everything else
      // uses the browser's own smooth scroll, which a finger can interrupt.
      if (!options.easing && !options.onComplete) {
        window.scrollTo({ top: to, behavior: "smooth" });
        return;
      }
      const from = window.scrollY;
      const ms = (options.duration ?? 0.8) * 1000;
      const ease = options.easing ?? ((t: number) => 1 - Math.pow(1 - t, 4));
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, now - t0) / ms);
        window.scrollTo({ top: from + (to - from) * ease(t), behavior: "instant" as ScrollBehavior });
        if (t < 1) raf = requestAnimationFrame(step);
        else {
          raf = 0;
          (options.onComplete as (() => void) | undefined)?.();
        }
      };
      raf = requestAnimationFrame(step);
    },
    stop() {
      if (stopped) return;
      stopped = true;
      cancel();
      root.classList.add("lenis-stopped");
      window.addEventListener("touchmove", hold, { passive: false });
    },
    start() {
      if (!stopped) return;
      stopped = false;
      root.classList.remove("lenis-stopped");
      window.removeEventListener("touchmove", hold);
    },
    resize() {
      /* The browser already knows how tall the page is. */
    },
    destroy() {
      this.start();
      cancel();
      root.classList.remove("lenis");
    },
  };
}
