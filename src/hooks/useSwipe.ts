import { useRef } from "react";

/** Sideways swipes on a touch screen: `go(1)` for the next one, `go(-1)` for
 *  the last. Spread the result on the element; scrolling up and down through it
 *  stays the browser's own. */
export function useSwipe(go: (dir: 1 | -1) => void) {
  const from = useRef<{ x: number; y: number } | null>(null);
  return {
    style: { touchAction: "pan-y" } as const,
    onPointerDown: (e: React.PointerEvent) => {
      from.current = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY };
    },
    onPointerUp: (e: React.PointerEvent) => {
      const a = from.current;
      from.current = null;
      if (!a) return;
      const dx = e.clientX - a.x;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(e.clientY - a.y) * 1.4) go(dx < 0 ? 1 : -1);
    },
    onPointerCancel: () => {
      from.current = null;
    },
  };
}
