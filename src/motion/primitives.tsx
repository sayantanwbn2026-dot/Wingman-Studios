import { motion, useInView, useReducedMotion as useFramerReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import type { HTMLMotionProps, Variants } from "framer-motion";
import React, { useRef } from "react";
import { usePreloaded } from "./stage";

/** Shared editorial easing — matches the CSS transitions already used in the site. */
export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

/** One viewport rule for the whole site, so sections reveal at a consistent point. */
const VIEWPORT = { once: true, amount: 0.18, margin: "0px 0px -8% 0px" } as const;

type RevealProps = {
  children: React.ReactNode;
  /** Vertical travel in px. Keep small — this is a settle, not a slide. */
  y?: number;
  delay?: number;
  duration?: number;
  as?: keyof typeof motion;
} & Omit<HTMLMotionProps<"div">, "children">;

/**
 * Fades and settles a block the first time it scrolls into view.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  y = 14,
  delay = 0,
  duration = 0.85,
  as = "div",
  ...rest
}) => {
  const reduced = useFramerReducedMotion();
  const Tag = (motion as never as Record<string, React.ElementType>)[as as string];
  const ref = useRef<HTMLElement | null>(null);
  const inView = useInView(ref, VIEWPORT);
  // Held back until the opening preloader lifts, so it plays in view.
  const ready = usePreloaded();

  if (reduced) return <Tag {...rest}>{children}</Tag>;

  return (
    <Tag
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView && ready ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration, delay, ease: EASE_EDITORIAL }}
      {...rest}
    >
      {children}
    </Tag>
  );
};

/** Parent for a list that should reveal item by item. */
export const Stagger: React.FC<
  { children: React.ReactNode; step?: number; delay?: number } & Omit<HTMLMotionProps<"div">, "children">
> = ({ children, step = 0.07, delay = 0, ...rest }) => {
  const reduced = useFramerReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, VIEWPORT);
  const ready = usePreloaded();
  if (reduced) return <div {...(rest as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>;

  const variants: Variants = {
    hidden: {},
    shown: { transition: { staggerChildren: step, delayChildren: delay } },
  };

  return (
    <motion.div ref={ref} initial="hidden" animate={inView && ready ? "shown" : "hidden"} variants={variants} {...rest}>
      {children}
    </motion.div>
  );
};

/** Child of <Stagger>. */
export const StaggerItem: React.FC<
  { children: React.ReactNode; y?: number } & Omit<HTMLMotionProps<"div">, "children">
> = ({ children, y = 12, ...rest }) => {
  const reduced = useFramerReducedMotion();
  if (reduced) return <div {...(rest as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>;

  const variants: Variants = {
    hidden: { opacity: 0, y },
    shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_EDITORIAL } },
  };

  return (
    <motion.div variants={variants} {...rest}>
      {children}
    </motion.div>
  );
};

/** Spring used to take the last edge off scroll-linked motion. */
const PARALLAX_SPRING = { stiffness: 260, damping: 42, mass: 0.35, restDelta: 0.001 } as const;

/**
 * Moves content against the scroll direction while its section passes.
 * `distance` is total travel in px across the pass — keep it under ~90 or the
 * layer visibly detaches from the page.
 */
export const Parallax: React.FC<{
  children: React.ReactNode;
  distance?: number;
  /** Extra zoom on the moving layer. Needed on images so the travel never exposes an edge. */
  scale?: number;
  /** Smooth the raw scroll value. Off for layers that must track the page exactly. */
  spring?: boolean;
  className?: string;
}> = ({ children, distance = 48, scale = 1, spring = true, className }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useFramerReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smoothed = useSpring(scrollYProgress, PARALLAX_SPRING);
  const progress = spring ? smoothed : scrollYProgress;
  const y = useTransform(progress, [0, 1], [distance / 2, -distance / 2]);

  if (reduced) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      <motion.div
        className="parallax-layer h-full w-full"
        style={{ y, scale: scale === 1 ? undefined : scale }}
      >
        {children}
      </motion.div>
    </div>
  );
};

/**
 * Full-bleed media that drifts inside its own frame. The wrapper clips, the
 * image is oversized by the travel distance so no gap can appear at either end.
 */
export const ParallaxMedia: React.FC<{
  children: React.ReactNode;
  distance?: number;
  className?: string;
}> = ({ children, distance = 70, className }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useFramerReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smoothed = useSpring(scrollYProgress, PARALLAX_SPRING);
  const y = useTransform(smoothed, [0, 1], [-distance / 2, distance / 2]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className ?? ""}`}>
      <motion.div
        className="parallax-layer absolute inset-0"
        style={
          reduced
            ? undefined
            : { y, top: -distance / 2 - 2, bottom: -distance / 2 - 2, height: "auto" }
        }
      >
        {children}
      </motion.div>
    </div>
  );
};

/**
 * Scroll-linked value for a section: 0 as it enters, 1 as it leaves.
 * Use when a component needs to drive several properties at once.
 */
export function useSectionProgress<T extends HTMLElement = HTMLDivElement>(
  offset: ["start end", "end start"] | ["start start", "end start"] = ["start end", "end start"]
) {
  const ref = useRef<T | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset });
  const progress = useSpring(scrollYProgress, PARALLAX_SPRING);
  return { ref, progress, raw: scrollYProgress };
}

/** Hairline progress indicator pinned under the header. */
export const ScrollProgressBar: React.FC<{ color?: string }> = ({ color = "#2A2926" }) => {
  const reduced = useFramerReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  if (reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%", backgroundColor: color }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[9500] h-[2px] opacity-70"
    />
  );
};
