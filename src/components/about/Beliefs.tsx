import { motion } from "framer-motion";
import React, { useState } from "react";
import { BELIEFS, WONT_DO } from "../../data/aboutData";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useReducedMotion } from "../../hooks/useStudioUtils";
import { EASE_EDITORIAL, Reveal, Stagger, StaggerItem } from "../../motion/primitives";

/* Beliefs: five claims, each backed by what we actually do about it. The
   row in focus (pointer, keyboard or tap) fills dark from the bottom — the
   same gesture as every button on the site — and its proof slides in. Rows
   keep a fixed height, so nothing below ever jumps. Then the short list of
   things we refuse to do, struck through as it scrolls in. */
export const Beliefs: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  // On phones the proof is always shown (there is no hover to ask for it);
  // reserving hidden space there would only leave gaps.
  const wide = useMediaQuery("(min-width: 810px)");

  return (
    <section id="beliefs" aria-labelledby="beliefs-heading" className="section-py w-full bg-[#F5F3EF]">
      <div className="editorial-gutter grid grid-cols-1 gap-8 pb-12 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-16">
        <Reveal className="flex flex-col gap-3 min-[810px]:col-span-4">
          <p className="type-micro text-[#6E6B64]">(02) Beliefs</p>
          <div className="flex items-baseline gap-2.5 pt-1">
            <span className="text-[22px] font-light leading-none tracking-[-0.02em] tabular-nums text-[#2A2926] min-[810px]:text-[26px]">
              05
            </span>
            <span className="type-micro text-[#8A867E]">Claims, each with proof</span>
          </div>
        </Reveal>
        <Reveal delay={0.06} className="min-[810px]:col-span-8">
          <h2 id="beliefs-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
            What we believe is only worth what we do about it.{" "}
            <span className="text-[#6E6B64]">So here's both.</span>
          </h2>
        </Reveal>
      </div>

      <ol className="border-t border-[#DEDAD3]">
        {BELIEFS.map((b, i) => {
          const on = i === active;
          const showProof = on || !wide;
          return (
            <li key={b.claim} className="border-b border-[#DEDAD3]">
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`belief-${i}`}
                onClick={() => setActive(i)}
                onFocus={() => setActive(i)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setActive(i);
                }}
                className="group relative isolate block w-full cursor-pointer overflow-hidden text-left outline-none"
              >
                {/* Fill: wipes up like the buttons do */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 origin-bottom bg-[#1C1B19]"
                  style={{
                    transform: on ? "scaleY(1)" : "scaleY(0)",
                    transition: reducedMotion ? "none" : "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />
                <span className="editorial-gutter grid grid-cols-12 items-start gap-x-3 gap-y-4 py-7 min-[810px]:min-h-[148px] min-[810px]:items-center min-[810px]:py-9">
                  <span
                    className="type-micro col-span-2 pt-2 tabular-nums transition-colors duration-500 min-[810px]:col-span-1 min-[810px]:pt-0"
                    style={{ color: on ? "#8E9A8B" : "#A9A59D" }}
                  >
                    0{i + 1}
                  </span>
                  <span
                    className="col-span-10 text-[clamp(26px,3vw,46px)] leading-[1.02] tracking-[-0.04em] transition-[color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] min-[810px]:col-span-6"
                    style={{
                      color: on ? "#F5F3EF" : "#2A2926",
                      transform: on && !reducedMotion ? "translate3d(8px,0,0)" : "translate3d(0,0,0)",
                    }}
                  >
                    {b.claim}
                  </span>
                  <span
                    id={`belief-${i}`}
                    className="type-small col-span-10 col-start-3 max-w-[44ch] transition-[opacity,transform,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] min-[810px]:col-span-5 min-[810px]:col-start-auto"
                    style={{
                      color: on ? "rgba(245,243,239,.72)" : "#6E6B64",
                      opacity: showProof ? 1 : 0.0001,
                      transform: showProof || reducedMotion ? "translate3d(0,0,0)" : "translate3d(0,8px,0)",
                    }}
                  >
                    <span className="type-micro mb-2 block" style={{ color: on ? "#8E9A8B" : "#8A867E" }}>
                      In practice
                    </span>
                    {b.practice}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Won't do */}
      <div className="editorial-gutter grid grid-cols-1 gap-8 pt-20 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pt-28">
        <Reveal className="flex flex-col gap-3 min-[810px]:col-span-4">
          <p className="type-micro text-[#6E6B64]">(Won't do)</p>
          <p className="type-small max-w-[30ch] text-[#8A867E]">
            Saying no is most of a point of view. These are the ones we say most often.
          </p>
        </Reveal>
        <Stagger step={0.09} className="flex flex-col border-t border-[#DEDAD3] min-[810px]:col-span-8">
          {WONT_DO.map((item) => (
            <StaggerItem key={item} y={0} className="border-b border-[#DEDAD3] py-4 min-[810px]:py-5">
              <span className="relative inline-block text-[clamp(20px,2vw,28px)] leading-[1.2] tracking-[-0.02em] text-[#8A867E]">
                {item}
                <motion.span
                  aria-hidden="true"
                  className="absolute left-0 right-0 top-[55%] h-px origin-left bg-[#2A2926]"
                  variants={{
                    hidden: { scaleX: 0 },
                    shown: { scaleX: 1, transition: { duration: 0.9, delay: 0.2, ease: EASE_EDITORIAL } },
                  }}
                />
                <span className="sr-only"> — we don't do this</span>
              </span>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
};
