import React from "react";
import { Reveal } from "../../motion/primitives";
import { StudioFrame } from "./StudioFrame";

/* About cover: set in the same scale as the home page's section openers —
   a micro label on the left, the statement in lead type on the right — then
   the studio itself, opening to full bleed as it scrolls in. */
export const AboutCover: React.FC = () => (
  <section id="top" aria-labelledby="about-heading" className="w-full bg-[#F5F3EF] pt-[72px] min-[810px]:pt-[88px]">
    {/* Context row */}
    <div className="editorial-gutter grid grid-cols-2 gap-x-3 gap-y-2 min-[810px]:grid-cols-12">
      <p className="type-micro text-[#6E6B64] min-[810px]:col-span-4">(About)</p>
      <p className="type-micro text-right text-[#2A2926] min-[810px]:col-span-3 min-[810px]:text-left">Est. 2026</p>
      <p className="type-micro text-[#2A2926] min-[810px]:col-span-3">India</p>
      <p className="type-micro text-right text-[#2A2926] min-[810px]:col-span-2">2 founders</p>
    </div>

    <div className="editorial-gutter grid grid-cols-1 gap-8 pb-14 pt-16 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-20 min-[810px]:pt-28">
      <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
      <div className="flex flex-col gap-5 min-[810px]:col-span-8">
        <Reveal>
          <h1 id="about-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
            Wingman Studio is two founders who design, build and market&nbsp;— one small studio in India.
          </h1>
        </Reveal>
        <Reveal delay={0.06}>
          <p className="type-lead max-w-[46ch] text-[#6E6B64]">
            We started it in 2026 so the people who pitch the work are the people who make it. Your brand is the hero;
            we&rsquo;re the wingman.
          </p>
        </Reveal>
      </div>
    </div>

    <StudioFrame />
  </section>
);
