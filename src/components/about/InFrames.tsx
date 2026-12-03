import { motion, useMotionValue } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import React, { useRef, useState } from "react";
import { STUDIO_FRAMES } from "../../data/aboutData";
import { useReducedMotion } from "../../hooks/useStudioUtils";
import { Reveal } from "../../motion/primitives";
import { Plate } from "./Plate";

const pad = (n: number) => String(n).padStart(2, "0");

/* Studio, in frames: a contact sheet you move through sideways. It's a native
   scroller (trackpad, touch, keyboard and snap all work for free); a mouse can
   also grab and throw it, and the arrows step one frame at a time. Portrait
   and landscape frames alternate so the strip has a rhythm, not a grid. */
export const InFrames: React.FC = () => {
  const reduced = useReducedMotion();
  const scroller = useRef<HTMLDivElement | null>(null);
  const progress = useMotionValue(0);
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ x: 0, left: 0 });
  const total = STUDIO_FRAMES.length;

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const p = max > 0 ? el.scrollLeft / max : 0;
    progress.set(p);
    // The frame nearest the left edge is "current"; at the end, the last one.
    let i = total - 1;
    if (p < 0.995) {
      const figs = el.querySelectorAll("figure");
      const base = figs[0]?.offsetLeft ?? 0;
      let best = Infinity;
      figs.forEach((f, k) => {
        const d = Math.abs(f.offsetLeft - base - el.scrollLeft);
        if (d < best) {
          best = d;
          i = k;
        }
      });
    }
    setIndex((prev) => (prev === i ? prev : i));
  };

  const step = (dir: 1 | -1) => {
    const el = scroller.current;
    const first = el?.querySelector("figure");
    if (!el || !first) return;
    el.scrollBy({ left: dir * (first.getBoundingClientRect().width + 12), behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <section id="frames" aria-labelledby="frames-heading" className="section-pb w-full overflow-hidden bg-[#F5F3EF]">
      <div className="editorial-gutter">
        <div className="grid grid-cols-1 gap-8 border-t border-[#DEDAD3] pb-10 pt-16 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-14 min-[810px]:pt-20">
          <Reveal className="flex flex-col gap-3 min-[810px]:col-span-4">
            <p className="type-micro text-[#6E6B64]">(Studio, in frames)</p>
            <div className="flex items-baseline gap-2.5 pt-1">
              <span className="text-[22px] font-light leading-none tracking-[-0.02em] tabular-nums text-[#2A2926] min-[810px]:text-[26px]">
                {pad(total)}
              </span>
              <span className="type-micro text-[#8A867E]">Frames from the room</span>
            </div>
          </Reveal>
          <Reveal delay={0.06} className="min-[810px]:col-span-8">
            <h2 id="frames-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
              Where the work happens.{" "}
              <span className="text-[#6E6B64]">Good light, a long table, and a wall of work in progress that never quite gets cleared.</span>
            </h2>
          </Reveal>
        </div>
      </div>

      {/* The strip */}
      <div
        ref={scroller}
        role="region"
        aria-label="Photographs of the studio. Scroll sideways or use the arrow buttons."
        tabIndex={0}
        data-cursor-label="Drag"
        onScroll={onScroll}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button !== 0) return;
          const el = scroller.current;
          if (!el) return;
          drag.current = { x: e.clientX, left: el.scrollLeft };
          setDragging(true);
          el.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          const el = scroller.current;
          if (!el) return;
          el.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className={`editorial-gutter flex items-start gap-3 overflow-x-auto overscroll-x-contain outline-none [scrollbar-width:none] focus-visible:ring-1 focus-visible:ring-[#2A2926] [&::-webkit-scrollbar]:hidden scroll-pl-[14px] min-[810px]:scroll-pl-[20px] ${
          dragging ? "cursor-grabbing select-none" : "snap-x snap-mandatory cursor-grab"
        }`}
      >
        {STUDIO_FRAMES.map((f, i) => {
          const portrait = f.shape === "portrait";
          return (
            <figure
              key={f.image}
              className={`group shrink-0 snap-start ${
                portrait ? "w-[72vw] min-[810px]:w-[34vw] min-[1200px]:w-[26vw]" : "w-[86vw] min-[810px]:w-[52vw] min-[1200px]:w-[40vw]"
              } ${i % 2 === 1 ? "min-[810px]:mt-16" : ""}`}
            >
              <Plate
                src={f.image}
                alt={f.alt}
                sizes={portrait ? "(min-width: 1200px) 26vw, (min-width: 810px) 34vw, 72vw" : "(min-width: 1200px) 40vw, (min-width: 810px) 52vw, 86vw"}
                className={portrait ? "aspect-[4/5]" : "aspect-[4/3]"}
                imgClassName="transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
              />
              <figcaption className="flex items-baseline gap-3 pt-3">
                <span className="type-micro tabular-nums text-[#A9A59D]">Fig. {pad(i + 2)}</span>
                <span className="type-small text-[#2A2926]">{f.caption}</span>
              </figcaption>
            </figure>
          );
        })}
        {/* Trailing gutter so the last frame can snap clear of the edge */}
        <span aria-hidden="true" className="w-px shrink-0" />
      </div>

      {/* Progress + controls */}
      <div className="editorial-gutter flex items-center gap-5 pt-8">
        <span className="type-micro w-[56px] tabular-nums text-[#2A2926]" aria-live="polite">
          {pad(index + 1)} <span className="text-[#A9A59D]">/ {pad(total)}</span>
        </span>
        <div className="relative h-[2px] flex-1 overflow-hidden bg-[#DEDAD3]" aria-hidden="true">
          <motion.div className="absolute inset-0 origin-left bg-[#2A2926]" style={{ scaleX: progress }} />
        </div>
        <div className="flex gap-2">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => step(dir)}
              aria-label={dir === -1 ? "Previous frame" : "Next frame"}
              disabled={dir === -1 ? index === 0 : index === total - 1}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-[#DEDAD3] text-[#2A2926] transition-colors duration-300 hover:border-[#2A2926] hover:bg-[#2A2926] hover:text-[#F5F3EF] disabled:cursor-default disabled:opacity-35 disabled:hover:border-[#DEDAD3] disabled:hover:bg-transparent disabled:hover:text-[#2A2926]"
            >
              {dir === -1 ? <ArrowLeft className="h-4 w-4" strokeWidth={1.5} /> : <ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
