import { motion, type MotionValue, useScroll, useTransform } from "framer-motion";
import React, { useRef } from "react";
import { ABOUT_MANIFESTO } from "../../data/aboutData";
import { useReducedMotion } from "../../hooks/useStudioUtils";
import { Reveal } from "../../motion/primitives";

/* The manifesto inks in as it's read: each word lifts from a quiet grey to
   full ink as the paragraph moves up the screen, so the reader's position is
   always visible in the text itself. Opacity only — composited, no repaint. */
export const Manifesto: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLParagraphElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = ABOUT_MANIFESTO.split(" ");

  return (
    <section aria-label="What we believe in one paragraph" className="section-py editorial-gutter w-full bg-[#F5F3EF]">
      <div className="grid grid-cols-1 gap-8 min-[810px]:grid-cols-12 min-[810px]:gap-3">
        <Reveal className="flex flex-col gap-3 min-[810px]:col-span-4">
          <p className="type-micro text-[#6E6B64]">(In short)</p>
          <div className="flex items-baseline gap-2.5 pt-1">
            <span className="text-[22px] font-light leading-none tracking-[-0.02em] tabular-nums text-[#2A2926] min-[810px]:text-[26px]">
              {words.length}
            </span>
            <span className="type-micro text-[#8A867E]">Words, no jargon</span>
          </div>
        </Reveal>

        <p
          ref={ref}
          className="text-[clamp(28px,3.6vw,56px)] leading-[1.1] tracking-[-0.035em] text-[#2A2926] min-[810px]:col-span-8"
        >
          {words.map((word, i) =>
            reducedMotion ? (
              <React.Fragment key={i}>{word} </React.Fragment>
            ) : (
              <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
                {word}
              </Word>
            )
          )}
        </p>
      </div>
    </section>
  );
};

const Word: React.FC<{ progress: MotionValue<number>; range: [number, number]; children: string }> = ({
  progress,
  range,
  children,
}) => {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{children}</motion.span>{" "}
    </>
  );
};
