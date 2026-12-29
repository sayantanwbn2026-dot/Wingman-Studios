import { useEffect, useState } from "react";
import { useLenis } from "./useLenis";

/* The feel: the frame settles into the middle in SETTLE_MS, and the next
   deliberate scroll gesture lets the page go. GAP_MS of quiet ends a
   gesture, so one long swipe can't both arrive and leave. */
const SETTLE_MS = 480;
const GAP_MS = 110;
/* How close the frame has to be to the middle before the page holds, and how
   far away it has to get again before it can hold a second time. */
const CATCH = 0.42;
const FREE = 0.95;

/**
 * Hold the page on one element: as it reaches the middle of the screen the
 * page stops there, and the visitor's next scroll carries on in the direction
 * they pushed. Returns true while the page is being held, for a quiet hint.
 *
 * Only ever one hold per approach: once released, it won't catch again until
 * the element is well off the screen, so nobody gets stuck on it.
 */
export function useHoldLock(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const [held, setHeld] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    if (!enabled) {
      setHeld(false);
      return;
    }
    const el = ref.current;
    if (!el || !lenis) return;

    /* Where the page sits with the frame centred. */
    const anchor = () => {
      const r = el.getBoundingClientRect();
      return Math.round(r.top + window.scrollY - Math.max(0, (window.innerHeight - r.height) / 2));
    };

    /* Only a scroll the visitor made themselves is held; a jump made by the
       page (a link, back to top, the palette) passes straight through. */
    let lastGesture = -1e9;
    const theirs = () => performance.now() - lastGesture < 1200;
    const noted = () => {
      lastGesture = performance.now();
    };

    let state: "idle" | "holding" | "spent" = "idle";
    let settledAt = -1e9;
    let used = false; // this gesture has already been spent
    let lastWheel = 0;
    let level = 0; // how hard the wheel is pushing, momentum included

    const hold = () => {
      state = "holding";
      used = true; // the flick that brought the page here doesn't also release it
      settledAt = performance.now();
      setHeld(true);
      lenis.stop();
      lenis.scrollTo(anchor(), {
        duration: SETTLE_MS / 1000,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
        force: true,
        lock: true,
      });
    };

    const release = (dir: 1 | -1) => {
      state = "spent";
      setHeld(false);
      lenis.start();
      lenis.scrollTo(anchor() + dir * window.innerHeight * 0.8, { duration: 0.6, force: true });
    };

    const onScroll = () => {
      const y = window.scrollY;
      const a = anchor();
      const away = Math.abs(y - a);
      if (state === "idle" && away < window.innerHeight * CATCH && theirs()) hold();
      else if (state === "spent" && away > window.innerHeight * FREE) state = "idle";
      else if (state === "holding" && performance.now() - settledAt > SETTLE_MS && away > window.innerHeight * 0.5) {
        /* Carried away some other way (a link, the keyboard, a jump). */
        state = "spent";
        setHeld(false);
        lenis.start();
      }
    };

    /* One release per gesture: a gesture starts after a pause in the wheel, or
       when it surges well past the dying momentum of the last one, so a fresh
       flick counts at once while one long swipe still only counts once. */
    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const a = Math.abs(d);
      const gap = now - lastWheel;
      lastWheel = now;
      const prev = gap > GAP_MS ? 0 : level;
      level = Math.max(a, prev * 0.9);
      if (gap > GAP_MS || (a >= 14 && a > prev * 1.8)) used = false;
      if (state !== "holding") return;
      e.preventDefault();
      if (used || a < 4 || now - settledAt < SETTLE_MS * 0.6) return;
      used = true;
      release(d > 0 ? 1 : -1);
    };

    /* The keyboard is never trapped: a key that scrolls lets go at once. */
    const onKey = (e: KeyboardEvent) => {
      if (state !== "holding") return;
      const fwd = ["ArrowDown", "PageDown", "End"].includes(e.key) || (e.key === " " && !e.shiftKey);
      const back = ["ArrowUp", "PageUp", "Home"].includes(e.key) || (e.key === " " && e.shiftKey);
      if (!fwd && !back) return;
      e.preventDefault();
      release(fwd ? 1 : -1);
    };

    const quiet = { capture: true, passive: true } as const;
    window.addEventListener("wheel", noted, quiet);
    window.addEventListener("touchstart", noted, quiet);
    window.addEventListener("touchmove", noted, quiet);
    window.addEventListener("keydown", noted, quiet);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("keydown", onKey);
    onScroll();
    return () => {
      window.removeEventListener("wheel", noted, quiet);
      window.removeEventListener("touchstart", noted, quiet);
      window.removeEventListener("touchmove", noted, quiet);
      window.removeEventListener("keydown", noted, quiet);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel, { capture: true } as EventListenerOptions);
      window.removeEventListener("keydown", onKey);
      if (state === "holding") lenis.start();
      setHeld(false);
    };
  }, [ref, enabled, lenis]);

  return held;
}
