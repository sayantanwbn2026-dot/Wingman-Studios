import { motion, type MotionValue, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import React, { useRef } from "react";
import { ABOUT_CHAPTERS } from "../../data/aboutData";
import { scrollToSection, useReducedMotion } from "../../hooks/useStudioUtils";
import { EASE_EDITORIAL } from "../../motion/primitives";
import { RollingText } from "../RollingText";
import { StudioClock } from "../StudioClock";
import { WingMark } from "../WingMark";

const LINES: { text: string; muted?: boolean }[] = [
  { text: "Your brand is" },
  { text: "the hero." },
  { text: "We’re the", muted: true },
  { text: "wingman.", muted: true },
];

function usePlane(
  spx: MotionValue<number>,
  spy: MotionValue<number>,
  spread: MotionValue<number>,
  depth: number,
  i: number
) {
  return {
    x: useTransform([spx, spread], ([x, s]: number[]) => x * depth * 90 - s * i * 60),
    y: useTransform([spy, spread], ([y, s]: number[]) => y * depth * 60 + s * (i - 1) * 140),
    rotate: useTransform(spread, (s) => s * (i - 1) * 4),
  };
}

/* About cover. The headline sets the studio's position in four short lines;
   the wing beside it unfolds from its shared edge (as in the reel), each
   plane answers the pointer at its own depth, and the planes drift apart as
   the page scrolls. The chapter index along the bottom is the page's table of
   contents: six chunks, each one click away. */
export const AboutHero: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);

  // Pointer depth: -0.5..0.5 across the hero, springed so it has weight.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spx = useSpring(px, { stiffness: 90, damping: 18, mass: 0.6 });
  const spy = useSpring(py, { stiffness: 90, damping: 18, mass: 0.6 });

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const spread = useSpring(scrollYProgress, { stiffness: 220, damping: 40, mass: 0.4 });

  // Three planes, three depths: the back plane barely moves, the front one most.
  const planes = [
    usePlane(spx, spy, spread, 0.5, 0),
    usePlane(spx, spy, spread, 1, 1),
    usePlane(spx, spy, spread, 1.6, 2),
  ];
  const headlineY = useTransform(spread, [0, 1], [0, -80]);

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-labelledby="about-heading"
      onPointerMove={onPointerMove}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#F5F3EF] pt-[72px] min-[810px]:pt-[88px]"
    >
      {/* Context row */}
      <div className="editorial-gutter grid grid-cols-2 gap-x-3 gap-y-2 min-[810px]:grid-cols-12">
        <p className="type-micro text-[#6E6B64] min-[810px]:col-span-4">(About)</p>
        <p className="type-micro text-right text-[#2A2926] min-[810px]:col-span-3 min-[810px]:text-left">Est. 2019</p>
        <p className="type-micro tabular-nums text-[#2A2926] min-[810px]:col-span-3">
          India · IST <StudioClock withSeconds={false} />
        </p>
        <p className="type-micro text-right text-[#2A2926] min-[810px]:col-span-2">06 people</p>
      </div>

      {/* Headline + wing */}
      <div className="editorial-gutter relative grid flex-1 grid-cols-1 items-center gap-10 py-14 min-[1024px]:grid-cols-12 min-[1024px]:gap-3">
        <motion.h1
          id="about-heading"
          className="type-display relative z-[2] min-[1024px]:col-span-7"
          style={reducedMotion ? undefined : { y: headlineY }}
        >
          {LINES.map((line, i) => (
            <span key={line.text} className="block overflow-hidden pb-[0.06em]">
              <motion.span
                className={`block ${line.muted ? "text-[#A9A59D]" : "text-[#2A2926]"}`}
                initial={reducedMotion ? false : { y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1.05, delay: 0.15 + i * 0.09, ease: EASE_EDITORIAL }}
              >
                {line.text}
              </motion.span>
            </span>
          ))}
        </motion.h1>

        <div
          data-cursor-label="The wing"
          className="relative min-[1024px]:col-span-5 min-[1024px]:pl-6 min-[1024px]:pr-[6%]"
        >
          <WingMark
            unfold={!reducedMotion}
            delay={0.35}
            color="#1C1B19"
            planes={reducedMotion ? undefined : planes}
            className="w-[92%] max-w-[520px] min-[1024px]:ml-auto"
          />
          <motion.p
            className="type-small mt-10 max-w-[38ch] text-[#6E6B64] min-[1024px]:ml-auto"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.1, ease: EASE_EDITORIAL }}
          >
            A web, brand and growth studio in India. Designers, engineers and marketers in one small team — since 2019.
          </motion.p>
        </div>
      </div>

      {/* Chapter index */}
      <nav aria-label="About chapters" className="editorial-gutter pb-5">
        <ol className="grid grid-cols-2 border-t border-[#DEDAD3] min-[810px]:grid-cols-3 min-[1200px]:grid-cols-6">
          {ABOUT_CHAPTERS.map((c, i) => (
            <motion.li
              key={c.id}
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.9 + i * 0.05, ease: EASE_EDITORIAL }}
              className="border-b border-[#DEDAD3] min-[1200px]:border-b-0 min-[1200px]:[&:not(:first-child)]:border-l min-[1200px]:[&:not(:first-child)]:pl-4"
            >
              <a
                href={`#${c.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(c.id, reducedMotion);
                }}
                className="group flex min-h-[56px] items-baseline gap-3 py-4 text-[#2A2926]"
              >
                <span className="type-micro tabular-nums text-[#A9A59D] transition-colors duration-300 group-hover:text-[#2A2926]">
                  {c.number}
                </span>
                <span className="type-small">
                  <RollingText>{c.label}</RollingText>
                </span>
              </a>
            </motion.li>
          ))}
        </ol>
      </nav>
    </section>
  );
};
