import { animate, useInView, useReducedMotion } from "framer-motion";
import * as React from "react";

/* Counts from 0 to `value` the first time it scrolls into view. Writes to the DOM
   directly so a running count never re-renders the section around it. */
export function CountUp({
  value,
  suffix = "",
  duration = 1.8,
  className,
}: {
  value: number;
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
      node.textContent = `${value}${suffix}`;
      return;
    }
    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        node.textContent = `${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, value, suffix, duration, reduced]);

  return (
    <span ref={ref} className={className} aria-label={`${value}${suffix}`}>
      {`0${suffix}`}
    </span>
  );
}
