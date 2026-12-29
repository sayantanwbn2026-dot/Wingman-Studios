import { useEffect } from "react";
import { useLenis } from "./useLenis";

/* The feel: each point glides into place in STEP_MS; a flick made in the
   first CHAIN_AT of a step is held and runs as soon as it's halfway, so two
   quick flicks still make two points. GAP_MS of quiet ends a gesture. */
const STEP_MS = 520;
const CHAIN_AT = 0.45;
const GAP_MS = 110;

/**
 * One point per scroll gesture, down a list that has something pinned beside
 * it: while the page is inside the list it stops on each point in turn, and
 * one more gesture past either end lets it go. Nothing is trapped — the
 * keyboard steps the same way, and any jump (a link, the menu, find) frees it.
 *
 * `stops` returns the page positions to rest at, in order, measured fresh
 * whenever the list is entered or the window changes size.
 */
export function useStopLock(stops: () => number[], enabled: boolean) {
  const lenis = useLenis();

  useEffect(() => {
    if (!enabled || !lenis) return;

    let at: number[] = [];
    const measure = () => {
      at = stops().filter((n) => Number.isFinite(n));
    };
    measure();
    if (at.length < 2) return;

    /* Only a scroll the visitor made themselves can catch the list. A jump
       made by the page — a menu link, back to top, the ⌘K palette — passes
       straight through, instead of being yanked into the nearest point. */
    let lastGesture = -1e9;
    const theirs = () => performance.now() - lastGesture < 1200;
    const noted = () => {
      lastGesture = performance.now();
    };

    let locked = false;
    let i = 0; // the point being rested on
    let stepAt = -1e9;
    let pending: 0 | 1 | -1 = 0;
    let flushT = 0;
    let used = false; // this gesture has already moved a point
    let lastWheel = 0;
    let level = 0; // how hard the wheel is pushing, momentum included
    let releasing = false;

    const first = () => at[0];
    const last = () => at[at.length - 1];
    const busy = () => performance.now() - stepAt < STEP_MS;

    const goTo = (k: number) => {
      i = k;
      stepAt = performance.now();
      lenis.scrollTo(at[k], {
        duration: STEP_MS / 1000,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
        force: true,
        lock: true,
      });
      window.clearTimeout(flushT);
      flushT = window.setTimeout(() => {
        const d = pending;
        pending = 0;
        if (d && locked) step(d);
      }, STEP_MS * CHAIN_AT + 10);
    };

    const nearest = (y: number) => {
      let k = 0;
      for (let j = 1; j < at.length; j++) if (Math.abs(at[j] - y) < Math.abs(at[k] - y)) k = j;
      return k;
    };

    const lock = () => {
      measure();
      if (at.length < 2) return;
      locked = true;
      pending = 0;
      used = true; // the gesture that carried the page in is spent
      lenis.stop();
      goTo(nearest(window.scrollY));
    };

    const release = (dir: 1 | -1) => {
      locked = false;
      releasing = true;
      pending = 0;
      lenis.start();
      lenis.scrollTo(dir > 0 ? last() + window.innerHeight * 0.75 : first() - window.innerHeight * 0.75, {
        duration: 0.6,
        force: true,
        onComplete: () => {
          releasing = false;
        },
      });
      window.setTimeout(() => {
        releasing = false;
      }, 900);
    };

    function step(dir: 1 | -1) {
      if (performance.now() - stepAt < STEP_MS * CHAIN_AT) {
        pending = dir;
        return;
      }
      const next = i + dir;
      if (next < 0 || next >= at.length) release(dir);
      else goTo(next);
    }

    /* Entering the list locks it; being carried well clear of it by anything
       else (a link, the menu, a jump) lets go. */
    const onScroll = () => {
      const y = window.scrollY;
      const inside = y > first() - 1 && y < last() + 1;
      if (!locked && !releasing && inside && theirs()) lock();
      else if (locked && !busy() && (y < first() - 60 || y > last() + 60)) {
        locked = false;
        lenis.start();
      }
    };

    /* A gesture starts after a pause in the wheel, or when it surges past the
       dying momentum of the last one, so a fresh flick counts at once while
       one long swipe still moves only one point. */
    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const a = Math.abs(d);
      const gap = now - lastWheel;
      lastWheel = now;
      const prev = gap > GAP_MS ? 0 : level;
      level = Math.max(a, prev * 0.9);
      if (gap > GAP_MS || (a >= 14 && a > prev * 1.8 && now - stepAt > 220)) used = false;
      if (!locked) return;
      e.preventDefault();
      if (used || a < 4) return;
      used = true;
      step(d > 0 ? 1 : -1);
    };

    const onKey = (e: KeyboardEvent) => {
      if (!locked) return;
      const fwd = ["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey);
      const back = ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
      if (!fwd && !back) return;
      e.preventDefault();
      step(fwd ? 1 : -1);
    };

    const opts = { capture: true, passive: true } as const;
    window.addEventListener("wheel", noted, opts);
    window.addEventListener("touchstart", noted, opts);
    window.addEventListener("touchmove", noted, opts);
    window.addEventListener("keydown", noted, opts);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("wheel", noted, opts);
      window.removeEventListener("touchstart", noted, opts);
      window.removeEventListener("touchmove", noted, opts);
      window.removeEventListener("keydown", noted, opts);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel, { capture: true } as EventListenerOptions);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", measure);
      window.clearTimeout(flushT);
      if (locked) lenis.start();
    };
  }, [stops, enabled, lenis]);
}
