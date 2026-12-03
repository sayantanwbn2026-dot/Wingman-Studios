import { cubicBezier, motion, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import React, { useRef } from "react";

/* Shared pieces for the scroll-driven product graphics. Every graphic is a
   single SVG on a 400 × 500 canvas (the same 4:5 plate the site uses for
   photographs) driven by one MotionValue from 0 to 1 — so the same drawing
   can be scrubbed by a pinned section, by a chapter scrolling past, or
   parked at 1 when someone prefers reduced motion. Nothing re-renders while
   it plays: every moving attribute is a motion value. */

export const W = 400;
export const H = 500;

export type Tone = "light" | "dark";

export interface Palette {
  bg: string;
  panel: string;
  line: string;
  ink: string;
  soft: string;
  faint: string;
  fill: string;
  live: string;
  inverse: string;
}

export const PALETTES: Record<Tone, Palette> = {
  light: {
    bg: "#ECE9E3",
    panel: "#F5F3EF",
    line: "#DEDAD3",
    ink: "#2A2926",
    soft: "#6E6B64",
    faint: "#A9A59D",
    fill: "#DEDAD3",
    live: "#8E9A8B",
    inverse: "#F5F3EF",
  },
  dark: {
    bg: "#242320",
    panel: "#2A2926",
    line: "rgba(245,243,239,0.12)",
    ink: "#F5F3EF",
    soft: "rgba(245,243,239,0.62)",
    faint: "rgba(245,243,239,0.36)",
    fill: "rgba(245,243,239,0.09)",
    live: "#8E9A8B",
    inverse: "#1C1B19",
  },
};

export interface GraphicProps {
  progress: MotionValue<number>;
  tone?: Tone;
  className?: string;
}

/** One step of a graphic's story, for captions that follow along. */
export interface GraphicStep {
  /** Progress at which this step becomes the current one. */
  at: number;
  title: string;
  text: string;
}

const easeOut = cubicBezier(0.22, 1, 0.36, 1);

/** 0 → 1 across [a, b] of the parent progress, eased, clamped. */
export function useSeg(p: MotionValue<number>, a: number, b: number, linear = false) {
  return useTransform(p, [a, b], [0, 1], linear ? { clamp: true } : { clamp: true, ease: easeOut });
}

/** Map a 0–1 segment to a range of values. */
export function useLerp(seg: MotionValue<number>, from: number, to: number) {
  return useTransform(seg, [0, 1], [from, to]);
}

/** SVG text whose content follows a motion value without re-rendering. */
export const LiveText: React.FC<
  { value: MotionValue<number>; format: (v: number) => string } & Omit<React.SVGProps<SVGTextElement>, "ref" | "format">
> = ({ value, format, ...rest }) => {
  const ref = useRef<SVGTextElement | null>(null);
  useMotionValueEvent(value, "change", (v) => {
    if (ref.current) ref.current.textContent = format(v);
  });
  return (
    <text ref={ref} {...rest}>
      {format(value.get())}
    </text>
  );
};

/** The plate every graphic sits on: a 4:5 SVG with an accessible summary. */
export const Canvas: React.FC<{ label: string; tone: Tone; className?: string; children: React.ReactNode }> = ({
  label,
  tone,
  className = "",
  children,
}) => (
  <svg
    viewBox={`0 0 ${W} ${H}`}
    role="img"
    aria-label={label}
    className={`block h-auto w-full select-none ${className}`}
    style={{ backgroundColor: PALETTES[tone].bg, fontFamily: "inherit", fontFeatureSettings: '"tnum"' }}
  >
    {children}
  </svg>
);

/** Small uppercase label, the graphics' version of type-micro. */
export const Micro: React.FC<React.SVGProps<SVGTextElement>> = ({ children, ...rest }) => (
  <text fontSize={8} letterSpacing={0.9} style={{ textTransform: "uppercase" }} {...rest}>
    {children}
  </text>
);

/** A panel that rises into place as `seg` goes 0 → 1. */
export const Panel: React.FC<{
  seg: MotionValue<number>;
  x: number;
  y: number;
  w: number;
  h: number;
  pal: Palette;
  rise?: number;
  children?: React.ReactNode;
}> = ({ seg, x, y, w, h, pal, rise = 14, children }) => {
  const ty = useTransform(seg, [0, 1], [rise, 0]);
  return (
    <motion.g style={{ opacity: seg, y: ty }}>
      <rect x={x} y={y} width={w} height={h} fill={pal.panel} stroke={pal.line} strokeWidth={1} />
      {children}
    </motion.g>
  );
};
