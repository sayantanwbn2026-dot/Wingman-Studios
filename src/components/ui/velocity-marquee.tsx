import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import * as React from "react";
import { cn } from "@/utils/cn";

const wrap = (min: number, max: number, v: number) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

/* A marquee whose speed and direction follow the page: scroll down and it runs
   faster, scroll up and it turns round. It also leans into the motion a little. */
export function VelocityMarquee({
  children,
  baseVelocity = 2.2,
  className,
}: {
  children: React.ReactNode;
  baseVelocity?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smoothVelocity, [-1800, 0, 1800], [-4, 0, 4], { clamp: false });
  const skew = useTransform(smoothVelocity, [-2400, 0, 2400], [6, 0, -6]);
  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`);
  const direction = React.useRef(1);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  // Off screen there is nothing to move: skip the per-frame work entirely.
  const inView = useInView(rootRef, { margin: "200px 0px" });

  useAnimationFrame((_, delta) => {
    if (reduced || !inView) return;
    let move = direction.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) direction.current = -1;
    else if (f > 0) direction.current = 1;
    move += direction.current * move * Math.abs(f);
    baseX.set(baseX.get() + move);
  });

  return (
    <div ref={rootRef} className={cn("flex overflow-hidden whitespace-nowrap", className)}>
      <motion.div className="parallax-layer flex shrink-0 flex-nowrap" style={{ x, skewX: reduced ? 0 : skew }}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="flex shrink-0 items-center" aria-hidden={i > 0}>
            {children}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
