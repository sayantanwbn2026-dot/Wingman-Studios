import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import React, { useRef } from "react";
import { STUDIO_PORTRAIT } from "../../data/studioData";
import { useReducedMotion } from "../../hooks/useStudioUtils";
import { Reveal } from "../../motion/primitives";
import { Plate } from "./Plate";

/* Fig. 01 — the room itself. The plate opens from inset to full bleed as it
   rises into view while the photograph settles inside it, like a camera
   pulling back. Scale only (no clip or size changes), so it stays on the
   compositor. */
export const StudioFrame: React.FC = () => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const p = useSpring(scrollYProgress, { stiffness: 200, damping: 40, mass: 0.4 });
  const frameScale = useTransform(p, [0, 1], [0.84, 1]);
  const imageScale = useTransform(p, [0, 1], [1.28, 1.02]);

  return (
    <section ref={ref} aria-label="The studio" className="w-full overflow-hidden bg-[#F5F3EF]">
      <figure>
        <motion.div
          className="relative h-[72svh] w-full min-[810px]:h-[92svh]"
          style={reduced ? undefined : { scale: frameScale }}
        >
          <Plate
            src={STUDIO_PORTRAIT.src}
            alt={STUDIO_PORTRAIT.alt}
            sizes="100vw"
            className="h-full w-full"
            imgStyle={reduced ? undefined : { scale: imageScale }}
          />
          {/* Corner marks: the plate reads as a print, not a banner */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0D0D0C]/45 to-transparent" />
          <span aria-hidden="true" className="type-micro absolute left-4 top-4 text-[#F5F3EF] min-[810px]:left-5 min-[810px]:top-5">
            (Fig. 01)
          </span>
          <span aria-hidden="true" className="type-micro absolute right-4 top-4 text-[#F5F3EF] min-[810px]:right-5 min-[810px]:top-5">
            India
          </span>
        </motion.div>
        <figcaption className="editorial-gutter grid grid-cols-1 gap-3 pt-5 min-[810px]:grid-cols-12">
          <Reveal className="type-micro text-[#6E6B64] min-[810px]:col-span-4">The studio</Reveal>
          <Reveal delay={0.05} className="type-small max-w-[52ch] text-[#2A2926] min-[810px]:col-span-6">
            One room, one long table. Strategy, design and code sit within earshot of each other — which is most of the
            method.
          </Reveal>
          <Reveal delay={0.1} className="type-micro text-[#A9A59D] min-[810px]:col-span-2 min-[810px]:text-right">
            Est. 2019
          </Reveal>
        </figcaption>
      </figure>
    </section>
  );
};
