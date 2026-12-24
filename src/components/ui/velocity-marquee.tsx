import { useReducedMotion } from "framer-motion";
import * as React from "react";
import { cn } from "@/utils/cn";
import { createMarquee } from "../../motion/marquee";
import { onPageScroll } from "../../motion/scroll";

/* A marquee whose speed and direction follow the page: scroll down and it runs
   faster, scroll up and it turns round. It also leans into the motion a little.
   The browser runs the strip; the page only adjusts its pace, a few times a
   second, while someone is scrolling past it. */
export function VelocityMarquee({
  children,
  baseVelocity = 2.2,
  className,
}: {
  children: React.ReactNode;
  /** % of the strip (four copies long) per second. */
  baseVelocity?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const leanRef = React.useRef<HTMLDivElement | null>(null);
  const stripRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    const lean = leanRef.current;
    const strip = stripRef.current;
    if (!root || !lean || !strip || reduced) return;

    // One copy is a quarter of the strip.
    let loop: ReturnType<typeof createMarquee> | null = null;
    let on = false;
    const ro = new ResizeObserver(() => {
      const w = strip.offsetWidth;
      loop ??= createMarquee(strip, (w * baseVelocity) / 100, 1);
      loop.measure(w / 4);
      loop.play(on);
    });
    ro.observe(strip);

    let dir = 1;
    let speed = 0;
    let lastY = window.scrollY;
    let lastT = 0;
    let settle = 0;
    const apply = () => {
      loop?.pace(dir * (1 + Math.min(4, Math.abs(speed) / 450)));
      const deg = Math.max(-6, Math.min(6, -speed / 400));
      lean.style.transform = Math.abs(deg) < 0.05 ? "" : `skewX(${deg.toFixed(2)}deg)`;
    };
    const offScroll = onPageScroll((y) => {
      if (!on) return;
      const now = performance.now();
      const dt = now - lastT;
      if (dt < 90) return;
      const v = dt > 400 ? 0 : ((y - lastY) / dt) * 1000;
      lastY = y;
      lastT = now;
      speed += (v - speed) * 0.5;
      if (Math.abs(speed) > 20) dir = speed < 0 ? -1 : 1;
      apply();
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        speed = 0;
        apply();
      }, 180);
    });

    // Off screen there is nothing to move.
    const io = new IntersectionObserver(
      ([e]) => {
        on = e.isIntersecting;
        loop?.play(on);
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(root);

    return () => {
      ro.disconnect();
      io.disconnect();
      offScroll();
      window.clearTimeout(settle);
      loop?.stop();
      lean.style.transform = "";
    };
  }, [reduced, baseVelocity]);

  return (
    <div ref={rootRef} className={cn("flex overflow-hidden whitespace-nowrap", className)}>
      <div ref={leanRef} className="flex shrink-0 transition-transform duration-500 ease-out">
        <div ref={stripRef} className="flex shrink-0 flex-nowrap">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="flex shrink-0 items-center" aria-hidden={i > 0}>
              {children}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
