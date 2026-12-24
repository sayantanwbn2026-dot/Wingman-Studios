import { motionValue, type MotionValue } from "framer-motion";
import { useEffect, useState } from "react";
import { TOUCH } from "./device";
import { fontsReady } from "./fonts";

/* One scroll engine for the whole site.

   Every scroll-linked effect registers what it follows here. Positions are
   measured once — when something changes size, or as a new scroll begins —
   and a scroll step is then plain arithmetic on a single shared reading. (Each
   effect used to re-measure its own element on every frame, which is what made
   phones stutter.)

   On touch screens, effects made only of transforms and opacity go one step
   further: near the viewport they are handed to the browser as scroll-driven
   animations, so they move with the finger on the graphics thread and the page
   itself does no work at all. Away from the viewport they are parked as plain
   styles and hold no graphics memory. Browsers without scroll timelines get
   the same movement written from the shared scroll step. */

/** "start end" = the target's start meets the viewport's end. Numbers are 0–1. */
export type ScrollOffset = readonly [string, string];

type Target = React.RefObject<HTMLElement | null>;

interface Track {
  el: HTMLElement;
  offset: ScrollOffset;
  /** Scroll positions where progress is 0 and 1. */
  a: number;
  b: number;
  last: number;
  /** True while script has to follow every scroll step (near, and not handed
      to the browser). */
  live: boolean;
  update: (y: number, force: boolean) => void;
}

const tracks = new Set<Track>();
const scrollListeners = new Set<(y: number) => void>();
const layoutListeners = new Set<() => void>();

let y = 0;
let vh = 0;
let max = 0;
let lastEvent = 0;
let lastRead = 0;
let trailing = 0;
let pending = 0;
let started = false;

const EDGE: Record<string, number> = { start: 0, center: 0.5, end: 1 };
const edge = (t: string) => EDGE[t] ?? Number(t);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Distance from the top of the page, ignoring transforms. */
function pageTop(el: HTMLElement): number {
  let top = 0;
  let node: HTMLElement | null = el;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

function place(t: Track) {
  const top = pageTop(t.el);
  const h = t.el.offsetHeight;
  const at = (pair: string) => {
    const [mine, view] = pair.split(" ");
    return top + edge(mine) * h - edge(view) * vh;
  };
  t.a = at(t.offset[0]);
  t.b = at(t.offset[1]);
}

const progressAt = (t: Track, pos: number) => (t.b === t.a ? 0 : clamp01((pos - t.a) / (t.b - t.a)));

function measure() {
  const doc = document.documentElement;
  vh = doc.clientHeight;
  max = Math.max(1, doc.scrollHeight - vh);
  y = window.scrollY;
  // All the reading first, then all the writing: one layout for the lot.
  tracks.forEach(place);
  tracks.forEach((t) => t.update(y, true));
  layoutListeners.forEach((l) => l());
}

/** Measure again on the next frame (any number of calls make one pass). */
export function remeasure() {
  if (pending) return;
  pending = requestAnimationFrame(() => {
    pending = 0;
    measure();
  });
}

function step() {
  window.clearTimeout(trailing);
  trailing = 0;
  lastRead = performance.now();
  y = window.scrollY;
  tracks.forEach((t) => t.update(y, false));
  scrollListeners.forEach((l) => l(y));
}

/** How often to look at the scroll position when nothing follows it closely. */
const GLANCE_MS = 100;

function onScroll() {
  const now = performance.now();
  // A fresh scroll after a pause: something may have moved in the meantime.
  if (now - lastEvent > 400) remeasure();
  lastEvent = now;
  // Asking where the page is makes the browser bring its styles up to date on
  // the spot. With nothing but browser-run effects on screen, a glance now and
  // then is enough (which section is near, whether the header should hide).
  let live = false;
  tracks.forEach((t) => (live ||= t.live));
  if (live || now - lastRead >= GLANCE_MS) step();
  else trailing ||= window.setTimeout(step, GLANCE_MS + 10);
}

/** Within reach of the screen: 0.75 of a screen either side of the change. */
const isNear = (t: Track, pos: number) =>
  pos > Math.min(t.a, t.b) - vh * 0.75 && pos < Math.max(t.a, t.b) + vh * 0.75;

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  y = window.scrollY;
  vh = document.documentElement.clientHeight;
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", remeasure);
  new ResizeObserver(remeasure).observe(document.body);
  void fontsReady().then(remeasure);
}

function register(t: Track) {
  start();
  tracks.add(t);
  remeasure();
  return () => {
    tracks.delete(t);
  };
}

/** Calls back with the scroll position on every scroll step. */
export function onPageScroll(cb: (y: number) => void) {
  start();
  scrollListeners.add(cb);
  return () => {
    scrollListeners.delete(cb);
  };
}

/** Calls back whenever the page has been measured again. */
export function onPageLayout(cb: () => void) {
  start();
  layoutListeners.add(cb);
  return () => {
    layoutListeners.delete(cb);
  };
}

/** The page's last known scroll position, viewport height and furthest scroll. */
export const pageMetrics = () => ({ y, vh, max });

/** 0 → 1 while `target` passes between the two offsets, as a motion value. */
export function useScrollProgress(target: Target, offset: ScrollOffset): MotionValue<number> {
  const [mv] = useState(() => motionValue(0));
  const [from, to] = offset;
  useEffect(() => {
    const el = target.current;
    if (!el) return;
    const t: Track = {
      el,
      offset: [from, to],
      a: 0,
      b: 1,
      last: -1,
      live: false,
      update(pos) {
        t.live = isNear(t, pos);
        const p = progressAt(t, pos);
        if (p === t.last) return;
        t.last = p;
        mv.set(p);
      },
    };
    return register(t);
  }, [target, from, to, mv]);
  return mv;
}

/* ---------------------------------------------------------------------------
   Touch: transforms and opacity straight from the scroll position
   ------------------------------------------------------------------------- */

export interface ScrubProps {
  /** Each is [value at progress 0, value at progress 1]. */
  y?: readonly [number, number];
  /** What `y` is counted in: px, or % of the layer's own height. */
  unit?: "px" | "%";
  scale?: readonly [number, number];
  scaleX?: readonly [number, number];
  scaleY?: readonly [number, number];
  rotate?: readonly [number, number];
  opacity?: readonly [number, number];
  /** The part of the progress the change happens in. Default: all of it. */
  at?: readonly [number, number];
}

const mix = (r: readonly [number, number], p: number) => r[0] + (r[1] - r[0]) * p;
const num = (v: number) => String(Math.round(v * 10000) / 10000);

function cssAt(s: ScrubProps, p: number, flat: boolean): { transform?: string; opacity?: string } {
  const parts: string[] = [];
  const u = s.unit ?? "px";
  if (s.y) parts.push(flat ? `translateY(${num(mix(s.y, p))}${u})` : `translate3d(0,${num(mix(s.y, p))}${u},0)`);
  if (s.scale) parts.push(`scale(${num(mix(s.scale, p))})`);
  if (s.scaleX) parts.push(`scaleX(${num(mix(s.scaleX, p))})`);
  if (s.scaleY) parts.push(`scaleY(${num(mix(s.scaleY, p))})`);
  if (s.rotate) parts.push(`rotate(${num(mix(s.rotate, p))}deg)`);
  return {
    ...(parts.length ? { transform: parts.join(" ") } : {}),
    ...(s.opacity ? { opacity: num(mix(s.opacity, p)) } : {}),
  };
}

type TimelineCtor = new (o: { source: Element; axis: string }) => AnimationTimeline;
let timeline: AnimationTimeline | null | undefined;
function pageTimeline(): AnimationTimeline | null {
  if (timeline !== undefined) return timeline;
  const Ctor = (window as unknown as { ScrollTimeline?: TimelineCtor }).ScrollTimeline;
  try {
    timeline = Ctor ? new Ctor({ source: document.documentElement, axis: "block" }) : null;
  } catch {
    timeline = null;
  }
  return timeline;
}

/** Ties `node`'s transform and opacity to `target`'s pass through the viewport. */
export function scrub(target: HTMLElement, node: HTMLElement, offset: ScrollOffset, props: ScrubProps) {
  const [p0, p1] = props.at ?? [0, 1];
  let anim: Animation | null = null;
  let frames = "";
  const local = (p: number) => clamp01((p - p0) / (p1 - p0));

  const park = (p: number) => {
    anim?.cancel();
    anim = null;
    frames = "";
    Object.assign(node.style, cssAt(props, local(p), true));
  };

  const t: Track = {
    el: target,
    offset,
    a: 0,
    b: 1,
    last: -1,
    live: false,
    update(pos, force) {
      const p = progressAt(t, pos);
      if (!isNear(t, pos)) {
        t.live = false;
        if (force || t.last !== -2) park(p);
        t.last = -2;
        return;
      }
      const tl = pageTimeline();
      t.live = !tl;
      if (!tl) {
        if (p === t.last && !force) return;
        t.last = p;
        Object.assign(node.style, cssAt(props, local(p), false));
        return;
      }
      if (anim && !force) return;
      t.last = p;
      // The whole page is the timeline; the change happens between two marks.
      const span = t.b - t.a;
      const from = t.a + p0 * span;
      const to = t.a + p1 * span;
      const at = (s: number) => cssAt(props, clamp01((s - from) / (to - from || 1)), false);
      const marks = [0, from, to, max].filter((s) => s >= 0 && s <= max).sort((m, n) => m - n);
      const kf = marks.map((s) => ({ offset: s / max, ...at(s) }));
      const key = JSON.stringify(kf);
      if (key === frames) return;
      frames = key;
      try {
        if (anim) (anim.effect as KeyframeEffect).setKeyframes(kf);
        else anim = node.animate(kf, { timeline: tl, fill: "both", easing: "linear" } as KeyframeAnimationOptions);
      } catch {
        timeline = null; // Not supported after all: the scroll step takes over.
        park(p);
      }
    },
  };
  const off = register(t);
  return () => {
    off();
    anim?.cancel();
  };
}

/** `scrub` as a hook, for touch screens. Does nothing elsewhere. */
export function useTouchScrub(target: Target, node: Target, offset: ScrollOffset, props: ScrubProps, enabled = true) {
  const key = JSON.stringify([offset, props]);
  useEffect(() => {
    const a = target.current;
    const b = node.current;
    if (!TOUCH || !enabled || !a || !b) return;
    const [o, s] = JSON.parse(key) as [ScrollOffset, ScrubProps];
    return scrub(a, b, o, s);
  }, [target, node, key, enabled]);
}
