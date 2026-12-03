import { motion, type MotionValue } from "framer-motion";
import React from "react";

/* The Wingman wing: three planes measured from the brand file (the same
   geometry the showreel draws), sharing one right edge. Coordinates are the
   reel's, shifted so the mark starts at 0,0 in a 1144 × 658 box. */
export const WING_PLANES = [
  "0,0 1144,0 1144,117 263,266",
  "411,275 1144,152 1144,259 630,498",
  "746,482 1144,297 1144,404 927,658",
] as const;

type PlaneMotion = { x?: MotionValue<number>; y?: MotionValue<number>; rotate?: MotionValue<number> };

/**
 * `unfold` draws each plane out from the shared right edge, as in the reel's
 * closing lockup. `planes` lets a caller drive each plane independently
 * (pointer depth, scroll spread) without this component knowing why.
 */
export const WingMark: React.FC<{
  className?: string;
  color?: string;
  unfold?: boolean;
  delay?: number;
  planes?: PlaneMotion[];
  title?: string;
}> = ({ className, color = "currentColor", unfold = false, delay = 0, planes, title }) => (
  <svg
    viewBox="0 0 1144 658"
    className={className}
    role={title ? "img" : undefined}
    aria-label={title}
    aria-hidden={title ? undefined : true}
    overflow="visible"
  >
    {WING_PLANES.map((points, i) => (
      <motion.polygon
        key={points}
        points={points}
        fill={color}
        style={{
          transformBox: "fill-box",
          transformOrigin: "100% 50%",
          x: planes?.[i]?.x,
          y: planes?.[i]?.y,
          rotate: planes?.[i]?.rotate,
        }}
        initial={unfold ? { scaleX: 0 } : false}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.1, delay: delay + i * 0.12, ease: [0.76, 0, 0.24, 1] }}
      />
    ))}
  </svg>
);
