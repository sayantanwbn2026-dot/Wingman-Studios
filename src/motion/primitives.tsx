import { motion, useReducedMotion as useFramerReducedMotion, useSpring, useTransform } from "framer-motion";
import type { HTMLMotionProps, MotionStyle, SpringOptions } from "framer-motion";
import React, { useEffect, useRef } from "react";
import { TOUCH } from "./device";
import { watchReveal } from "./reveal";
import { useScrollProgress, useTouchScrub, type ScrollOffset, type ScrubProps } from "./scroll";

/** Shared editorial easing — matches the CSS transitions already used in the site. */
export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

type Vars = React.CSSProperties & Record<`--${string}`, string>;

/** Marks an element to play its reveal the first time it scrolls into view. */
export function useReveal<T extends HTMLElement>(enabled = true) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    if (enabled && ref.current) return watchReveal(ref.current);
  }, [enabled]);
  return ref;
}

type RevealProps = {
  children?: React.ReactNode;
  /** Vertical travel in px. Keep small — this is a settle, not a slide. */
  y?: number;
  delay?: number;
  duration?: number;
  as?: keyof React.JSX.IntrinsicElements;
} & Omit<React.HTMLAttributes<HTMLElement>, "children">;

/**
 * Fades and settles a block the first time it scrolls into view.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  y = 14,
  delay = 0,
  duration = 0.85,
  as = "div",
  className = "",
  style,
  ...rest
}) => {
  const reduced = useFramerReducedMotion();
  const ref = useReveal<HTMLElement>(!reduced);
  const Tag = as as React.ElementType;

  if (reduced)
    return (
      <Tag className={className} style={style} {...rest}>
        {children}
      </Tag>
    );

  const vars: Vars = { "--ry": `${y}px`, "--rd": `${delay}s`, "--rt": `${duration}s`, ...style };
  return (
    <Tag ref={ref} className={`wm-reveal ${className}`} style={vars} {...rest}>
      {children}
    </Tag>
  );
};

/** Parent for a list that should reveal item by item. */
export const Stagger: React.FC<
  { children: React.ReactNode; step?: number; delay?: number } & Omit<React.HTMLAttributes<HTMLDivElement>, "children">
> = ({ children, step = 0.07, delay = 0, className = "", ...rest }) => {
  const reduced = useFramerReducedMotion();
  const ref = useReveal<HTMLDivElement>(!reduced);
  if (reduced)
    return (
      <div className={className} {...rest}>
        {children}
      </div>
    );
  return (
    <div ref={ref} data-step={step} data-delay={delay} className={`wm-stagger ${className}`} {...rest}>
      {children}
    </div>
  );
};

/** Child of <Stagger>. */
export const StaggerItem: React.FC<
  { children: React.ReactNode; y?: number } & Omit<React.HTMLAttributes<HTMLDivElement>, "children">
> = ({ children, y = 12, className = "", style, ...rest }) => {
  const reduced = useFramerReducedMotion();
  if (reduced)
    return (
      <div className={className} style={style} {...rest}>
        {children}
      </div>
    );
  const vars: Vars = { "--ry": `${y}px`, ...style };
  return (
    <div data-item="" className={className} style={vars} {...rest}>
      {children}
    </div>
  );
};

/** Spring used to take the last edge off scroll-linked motion. */
const PARALLAX_SPRING: SpringOptions = { stiffness: 260, damping: 42, mass: 0.35, restDelta: 0.001 };

const REST: readonly [number, number] = [0, 0];
const ONE: readonly [number, number] = [1, 1];

export type ScrubLayerProps = {
  /** The element whose pass through the viewport drives this layer. */
  target: React.RefObject<HTMLElement | null>;
  offset: ScrollOffset;
  /** Smooths the movement for wheels and trackpads. `false` tracks the page exactly. */
  spring?: SpringOptions | false;
  /** The moving layer itself, when the caller needs hold of it. */
  layerRef?: React.RefObject<HTMLDivElement | null>;
} & ScrubProps &
  Omit<React.HTMLAttributes<HTMLDivElement>, keyof ScrubProps | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> &
  Partial<Record<`data-${string}`, string>>;

/**
 * A layer whose position, size or opacity follows the scroll. With a mouse it
 * rides a light spring; on touch screens the browser moves it itself, in step
 * with the finger (see motion/scroll).
 */
export const ScrubLayer: React.FC<ScrubLayerProps> = (props) => {
  const reduced = useFramerReducedMotion();
  if (reduced) return <StillLayer {...props} />;
  return TOUCH ? <TouchScrubLayer {...props} /> : <SpringScrubLayer {...props} />;
};

/** Reduced motion: the same block, standing still. */
const StillLayer: React.FC<ScrubLayerProps> = ({
  target: _t, offset: _o, y: _y, unit: _u, scale: _s, scaleX: _x, scaleY: _sy, rotate: _r, opacity: _op, at: _a, spring: _sp, layerRef, ...rest
}) => <div ref={layerRef} {...rest} />;

const TouchScrubLayer: React.FC<ScrubLayerProps> = ({
  target, offset, y, unit, scale, scaleX, scaleY, rotate, opacity, at, spring: _spring, layerRef, ...rest
}) => {
  const own = useRef<HTMLDivElement | null>(null);
  const ref = layerRef ?? own;
  useTouchScrub(target, ref, offset, { y, unit, scale, scaleX, scaleY, rotate, opacity, at });
  return <div ref={ref} {...rest} />;
};

const SpringScrubLayer: React.FC<ScrubLayerProps> = ({
  target, offset, y, unit = "px", scale, scaleX, scaleY, rotate, opacity, at = [0, 1], spring = PARALLAX_SPRING, layerRef, style, ...rest
}) => {
  const raw = useScrollProgress(target, offset);
  const smooth = useSpring(raw, spring || PARALLAX_SPRING);
  const p = spring === false ? raw : smooth;
  const range = [at[0], at[1]];
  const my = useTransform(p, range, (y ?? REST).map((v) => `${v}${unit}`));
  const mScale = useTransform(p, range, [...(scale ?? ONE)]);
  const mScaleX = useTransform(p, range, [...(scaleX ?? ONE)]);
  const mScaleY = useTransform(p, range, [...(scaleY ?? ONE)]);
  const mRotate = useTransform(p, range, [...(rotate ?? REST)]);
  const mOpacity = useTransform(p, range, [...(opacity ?? ONE)]);
  const moving: MotionStyle = {
    ...(style as MotionStyle),
    ...(y ? { y: my } : {}),
    ...(scale ? { scale: mScale } : {}),
    ...(scaleX ? { scaleX: mScaleX } : {}),
    ...(scaleY ? { scaleY: mScaleY } : {}),
    ...(rotate ? { rotate: mRotate } : {}),
    ...(opacity ? { opacity: mOpacity } : {}),
  };
  return <motion.div ref={layerRef} style={moving} {...(rest as HTMLMotionProps<"div">)} />;
};

/** From a block's first pixel entering the screen to its last one leaving. */
export const PASSING: ScrollOffset = ["start end", "end start"];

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
  return (
    <div ref={ref} className={className}>
      <ScrubLayer
        target={ref}
        offset={PASSING}
        y={[distance / 2, -distance / 2]}
        scale={scale === 1 ? undefined : [scale, scale]}
        spring={spring ? undefined : false}
        className="parallax-layer h-full w-full"
      >
        {children}
      </ScrubLayer>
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
  return (
    // `relative` would win over a caller's `absolute` and leave the frame with
    // no height at all, so it is only added when there is nothing else.
    <div ref={ref} className={`${/\babsolute\b/.test(className ?? "") ? "" : "relative "}overflow-hidden ${className ?? ""}`}>
      <ScrubLayer
        target={ref}
        offset={PASSING}
        y={[-distance / 2, distance / 2]}
        className="parallax-layer absolute inset-0"
        style={reduced ? undefined : { top: -distance / 2 - 2, bottom: -distance / 2 - 2, height: "auto" }}
      >
        {children}
      </ScrubLayer>
    </div>
  );
};

/** Hairline progress indicator pinned under the header. */
export const ScrollProgressBar: React.FC<{ color?: string }> = ({ color = "#2A2926" }) => {
  const reduced = useFramerReducedMotion();
  // The page itself is the target: 0 at its top, 1 at its very end.
  const page = useRef<HTMLElement | null>(typeof document === "undefined" ? null : document.body);
  if (reduced) return null;
  return (
    <ScrubLayer
      target={page}
      offset={["start start", "end end"]}
      scaleX={[0, 1]}
      spring={{ stiffness: 140, damping: 30, restDelta: 0.001 }}
      aria-hidden="true"
      style={{ transformOrigin: "0% 50%", backgroundColor: color }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[9500] h-[2px] opacity-70"
    />
  );
};
