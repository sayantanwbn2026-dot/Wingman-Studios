import React from "react";
import { useContent } from "../../cms/content";
import { ContextRow } from "../page/kit";
import { Reveal } from "../../motion/primitives";
import { StudioFrame } from "./StudioFrame";

/* About cover: set in the same scale as the home page's section openers —
   the context row, the statement in lead type on the right — then the
   studio itself, opening to full bleed as it scrolls in. */
export const AboutCover: React.FC = () => {
  const { about } = useContent();
  return (
    <section id="top" aria-labelledby="about-heading" className="w-full bg-[#F5F3EF] pt-[72px] min-[810px]:pt-[88px]">
      <ContextRow label="About" context={about.context} />

      <div className="editorial-gutter grid grid-cols-1 gap-8 pb-14 pt-16 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-20 min-[810px]:pt-28">
        <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
        <div className="flex flex-col gap-5 min-[810px]:col-span-8">
          <Reveal>
            <h1 id="about-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
              {about.title}
            </h1>
          </Reveal>
          <Reveal delay={0.06}>
            <p className="type-lead max-w-[46ch] text-[#6E6B64]">{about.lead}</p>
          </Reveal>
        </div>
      </div>

      <StudioFrame />
    </section>
  );
};
