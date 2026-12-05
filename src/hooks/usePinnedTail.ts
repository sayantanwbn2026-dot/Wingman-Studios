import { useEffect, useState } from "react";

/** The top offset of a photo pinned beside a list (just under the header). */
export const PINNED_TOP = 96;

/** Width that keeps a 4:5 pinned photo no taller than the screen below the
 *  header (with a little air under it). */
export const PINNED_WIDTH = "min(100%, calc((100svh - 150px) * 0.8))";

/**
 * Room to leave after the last entry of a list that has a photo pinned
 * beside it, so the photo stays pinned — and whole — until that entry's
 * centre has risen a third of the way up the screen. Without it a short list
 * (or a short screen) pushes the photo up under the header before the later
 * entries are reached.
 */
export function usePinnedTail(
  stickyRef: React.RefObject<HTMLElement | null>,
  itemsRef: React.MutableRefObject<(HTMLElement | null)[]>,
  enabled: boolean,
  count: number
): number {
  const [tail, setTail] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setTail(0);
      return;
    }
    const measure = () => {
      const photo = stickyRef.current?.offsetHeight ?? 0;
      const items = itemsRef.current.slice(0, count).filter(Boolean) as HTMLElement[];
      const last = items[items.length - 1]?.offsetHeight ?? 0;
      setTail(Math.max(0, Math.round(PINNED_TOP + photo - window.innerHeight * 0.33 - last / 2)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stickyRef.current) ro.observe(stickyRef.current);
    itemsRef.current.forEach((el) => el && ro.observe(el));
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [enabled, count, stickyRef, itemsRef]);

  return tail;
}
