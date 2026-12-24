import { animate, useInView, useReducedMotion } from "framer-motion";
import * as React from "react";

/* Counts from 0 to `value` the first time it scrolls into view. Writes to the DOM
   directly so a running count never re-renders the section around it. */
export function CountUp({
  value,
  from = 0,
  prefix = "",
  suffix = "",
  duration = 1.8,
  className,
}: {
  value: number;
  /** Where the count starts — above `value` to count down (41 → 3). */
  from?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();

  React.useEffect(() => {
    const node = ref.current;
    if (!node || !inView) return;
    if (reduced) {
      node.textContent = `${prefix}${value}${suffix}`;
      return;
    }
    // Only when the figure itself changes, and in place: swapping the text on
    // every frame made the browser lay the block out again each time.
    let shown = "";
    const controls = animate(from, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        const next = `${prefix}${Math.round(v)}${suffix}`;
        if (next === shown) return;
        shown = next;
        if (node.firstChild) node.firstChild.nodeValue = next;
        else node.textContent = next;
      },
    });
    return () => controls.stop();
  }, [inView, value, from, prefix, suffix, duration, reduced]);

  return (
    <span ref={ref} className={className} aria-label={`${prefix}${value}${suffix}`}>
      {`${prefix}${from}${suffix}`}
    </span>
  );
}
