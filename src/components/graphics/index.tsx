import { motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import React, { useRef, useState } from "react";
import { useReducedMotion } from "../../hooks/useStudioUtils";
import { TYPE, pad2 } from "../page/kit";
import { BRAND_STEPS, BrandGraphic } from "./BrandGraphic";
import { BUILD_STEPS, BuildGraphic } from "./BuildGraphic";
import { GROWTH_STEPS, GrowthGraphic } from "./GrowthGraphic";
import type { GraphicProps, GraphicStep, Tone } from "./shared";
import { SYSTEM_STEPS, SystemGraphic } from "./SystemGraphic";
import { paren } from "../../cms/text";

export type GraphicKey = "build" | "brand" | "growth" | "system";

export const GRAPHICS: Record<GraphicKey, { C: React.FC<GraphicProps>; steps: GraphicStep[]; caption: string }> = {
  build: { C: BuildGraphic, steps: BUILD_STEPS, caption: "Northbound · build" },
  brand: { C: BrandGraphic, steps: BRAND_STEPS, caption: "Kvartal · identity" },
  growth: { C: GrowthGraphic, steps: GROWTH_STEPS, caption: "Lett Health · growth" },
  system: { C: SystemGraphic, steps: SYSTEM_STEPS, caption: "Havn · system" },
};

/** Where in the pinned section the graphic starts and finishes playing. */
const PLAY: [number, number] = [0.05, 0.88];

const Step: React.FC<{
  step: GraphicStep;
  nextAt: number;
  i: number;
  active: boolean;
  progress: MotionValue<number>;
  dark: boolean;
  onPick: () => void;
}> = ({ step, nextAt, i, active, progress, dark, onPick }) => {
  const fill = useTransform(progress, [step.at, nextAt], [0, 1], { clamp: true });
  const ink = dark ? "text-[#F5F3EF]" : "text-[#2A2926]";
  const faint = dark ? "text-[#F5F3EF]/40" : "text-[#A9A59D]";
  const soft = dark ? "text-[#F5F3EF]/60" : "text-[#6E6B64]";
  const hover = dark ? "group-hover:text-[#F5F3EF]/80" : "group-hover:text-[#2A2926]";
  const dim = dark ? "text-[#F5F3EF]/55" : "text-[#8A867E]";
  return (
    <li className={`relative border-b ${dark ? "border-[#F5F3EF]/12" : "border-[#DEDAD3]"}`}>
      <motion.span
        aria-hidden="true"
        className={`absolute inset-x-0 -bottom-px h-px ${dark ? "bg-[#F5F3EF]" : "bg-[#2A2926]"}`}
        style={{ scaleX: fill, originX: 0 }}
      />
      <button
        type="button"
        onClick={onPick}
        aria-current={active ? "step" : undefined}
        className="group flex w-full cursor-pointer flex-col gap-2 py-4 text-left min-[1024px]:py-5"
      >
        <span className="flex items-baseline gap-4">
          <span className={`type-micro w-6 shrink-0 tabular-nums transition-colors duration-500 ${active ? ink : faint}`}>{pad2(i + 1)}</span>
          <span className={`${TYPE.item} transition-colors duration-500 ${active ? ink : `${dim} ${hover}`}`}>{step.title}</span>
        </span>
        <span
          className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <span className="overflow-hidden">
            <span className={`type-small block max-w-[40ch] pl-10 ${soft}`}>{step.text}</span>
          </span>
        </span>
      </button>
    </li>
  );
};

/* Phones: the step list collapses to a segmented progress strip plus one
   caption, so the pinned drawing keeps its height on short screens. All
   captions share one grid cell, so the block holds the tallest one's height
   and nothing jumps as steps change. */
const StripSeg: React.FC<{ step: GraphicStep; nextAt: number; i: number; active: boolean; progress: MotionValue<number>; dark: boolean; onPick: () => void }> = ({
  step, nextAt, i, active, progress, dark, onPick,
}) => {
  const fill = useTransform(progress, [step.at, nextAt], [0, 1], { clamp: true });
  return (
    <button
      type="button"
      onClick={onPick}
      aria-current={active ? "step" : undefined}
      aria-label={`Step ${i + 1}: ${step.title}`}
      className="flex cursor-pointer flex-col gap-2 py-3 text-left"
    >
      <span className={`type-micro tabular-nums transition-colors duration-500 ${active ? (dark ? "text-[#F5F3EF]" : "text-[#2A2926]") : dark ? "text-[#F5F3EF]/40" : "text-[#A9A59D]"}`}>
        {pad2(i + 1)}
      </span>
      <span className={`relative block h-px w-full ${dark ? "bg-[#F5F3EF]/15" : "bg-[#DEDAD3]"}`}>
        <motion.span className={`absolute inset-0 ${dark ? "bg-[#F5F3EF]" : "bg-[#2A2926]"}`} style={{ scaleX: fill, originX: 0 }} />
      </span>
    </button>
  );
};

const StepStrip: React.FC<{ steps: GraphicStep[]; active: number; progress: MotionValue<number>; dark: boolean; onPick: (i: number) => void }> = ({
  steps, active, progress, dark, onPick,
}) => (
  <div className="flex flex-col gap-1 min-[1024px]:hidden">
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
      {steps.map((s, i) => (
        <StripSeg key={s.title} step={s} nextAt={steps[i + 1]?.at ?? 1} i={i} active={i === active} progress={progress} dark={dark} onPick={() => onPick(i)} />
      ))}
    </div>
    <div className="grid" aria-live="polite">
      {steps.map((s, i) => (
        <div
          key={s.title}
          aria-hidden={i !== active}
          className={`col-start-1 row-start-1 flex flex-col gap-1 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            i === active ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1.5 opacity-0"
          }`}
        >
          <p className={TYPE.item}>{s.title}</p>
          <p className={`type-small ${dark ? "text-[#F5F3EF]/60" : "text-[#6E6B64]"}`}>{s.text}</p>
        </div>
      ))}
    </div>
  </div>
);

/* A graphic played by scrolling: the section pins for a few screens, the
   drawing builds as you go, and the steps beside it light up in turn —
   click one to jump there. With reduced motion it's a still, finished
   drawing beside the full list. */
export const GraphicStory: React.FC<{
  graphic: GraphicKey;
  /** Step text from the CMS; the drawing's own defaults when empty. */
  steps?: GraphicStep[];
  caption?: string;
  id: string;
  label: string;
  title: string;
  muted: string;
  tone?: Tone;
}> = ({ graphic, id, label, title, muted, tone = "light", steps: stepsIn, caption }) => {
  const reduced = useReducedMotion();
  const dark = tone === "dark";
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.5", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 170, damping: 32, mass: 0.35, restDelta: 0.0005 });
  const driven = useTransform(smooth, PLAY, [0, 1], { clamp: true });
  const finished = useMotionValue(1);
  const progress = reduced ? finished : driven;
  const hint = useTransform(driven, [0, 0.04], [1, 0]);

  const base = GRAPHICS[graphic];
  const g = {
    ...base,
    steps: stepsIn && stepsIn.length ? [...stepsIn].sort((a, b) => a.at - b.at) : base.steps,
    caption: caption ?? base.caption,
  };
  const [active, setActive] = useState(0);
  useMotionValueEvent(driven, "change", (v) => {
    let a = 0;
    g.steps.forEach((s, i) => {
      if (v >= s.at) a = i;
    });
    setActive(a);
  });

  const pick = (i: number) => {
    const el = ref.current;
    if (!el || reduced) return;
    // Progress runs from the section's top at mid-screen to its end.
    const start = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.5;
    const travel = el.offsetHeight - window.innerHeight * 0.5;
    const at = g.steps[i].at + (i === g.steps.length - 1 ? 0.2 : 0.06);
    const target = start + travel * (PLAY[0] + at * (PLAY[1] - PLAY[0]));
    if (window.__lenis) window.__lenis.scrollTo(target, { duration: 1.4 });
    else window.scrollTo({ top: target, behavior: "smooth" });
  };

  const Graphic = g.C;
  const bg = dark ? "bg-[#1C1B19] text-[#F5F3EF]" : "bg-[#F5F3EF] text-[#2A2926]";

  return (
    <section ref={ref} id={id} aria-labelledby={`${id}-heading`} className={`relative w-full ${bg} ${reduced ? "section-py" : "h-[380vh]"}`}>
      <div className={`editorial-gutter ${reduced ? "" : "sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-[64px] min-[1024px]:pt-[72px]"}`}>
        <div className="grid grid-cols-1 items-center gap-5 min-[1024px]:grid-cols-12 min-[1024px]:gap-3">
          <div className="flex flex-col gap-4 min-[1024px]:col-span-5 min-[1024px]:gap-10">
            <div className="flex flex-col gap-2 min-[1024px]:gap-3">
              <p className={`type-micro ${dark ? "text-[#F5F3EF]/60" : "text-[#6E6B64]"}`}>{paren(label)}</p>
              <h2 id={`${id}-heading`} className={TYPE.item}>
                {title} <span className={dark ? "text-[#F5F3EF]/45" : "text-[#8A867E]"}>{muted}</span>
              </h2>
            </div>
            {reduced ? null : <StepStrip steps={g.steps} active={active} progress={driven} dark={dark} onPick={pick} />}
            <ol className={`border-t ${reduced ? "" : "hidden min-[1024px]:block"} ${dark ? "border-[#F5F3EF]/12" : "border-[#DEDAD3]"}`}>
              {g.steps.map((s, i) => (
                <Step
                  key={s.title}
                  step={s}
                  nextAt={g.steps[i + 1]?.at ?? 1}
                  i={i}
                  active={reduced || i === active}
                  progress={driven}
                  dark={dark}
                  onPick={() => pick(i)}
                />
              ))}
            </ol>
          </div>

          <div className="flex justify-center min-[1024px]:col-span-6 min-[1024px]:col-start-7 min-[1024px]:justify-end">
            <figure className="graphic-fit flex w-full flex-col gap-3">
              <div className={`relative ${dark ? "ring-1 ring-[#F5F3EF]/10" : ""}`}>
                <Graphic progress={progress} tone={tone} />
                {!reduced ? (
                  <motion.span
                    aria-hidden="true"
                    style={{ opacity: hint }}
                    className={`type-micro pointer-events-none absolute inset-x-0 bottom-4 text-center ${dark ? "text-[#F5F3EF]/60" : "text-[#6E6B64]"}`}
                  >
                    Scroll to play ↓
                  </motion.span>
                ) : null}
              </div>
              <figcaption className="flex items-center gap-4">
                <span className={`type-micro shrink-0 ${dark ? "text-[#F5F3EF]/45" : "text-[#A9A59D]"}`}>Fig. —</span>
                <span className={`relative h-px flex-1 ${dark ? "bg-[#F5F3EF]/12" : "bg-[#DEDAD3]"}`}>
                  <motion.span
                    className={`absolute inset-0 ${dark ? "bg-[#F5F3EF]" : "bg-[#2A2926]"}`}
                    style={{ scaleX: progress, originX: 0 }}
                  />
                </span>
                <span className={`type-micro shrink-0 ${dark ? "text-[#F5F3EF]/60" : "text-[#6E6B64]"}`}>{g.caption}</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
};

/** A graphic scrubbed by an element's own scroll position — for chapters
    that scroll normally rather than pinning. */
type ScrollOffset = NonNullable<NonNullable<Parameters<typeof useScroll>[0]>["offset"]>;

export function useScrubProgress(target: React.RefObject<HTMLElement | null>, offset: ScrollOffset) {
  const { scrollYProgress } = useScroll({ target, offset });
  return useSpring(scrollYProgress, { stiffness: 170, damping: 32, mass: 0.35, restDelta: 0.0005 });
}
