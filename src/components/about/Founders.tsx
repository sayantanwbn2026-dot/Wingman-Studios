import { ArrowUpRight } from "lucide-react";
import React from "react";
import { FOUNDERS } from "../../data/aboutData";
import { STUDIO_EMAIL } from "../../data/studioData";
import { Reveal, Stagger, StaggerItem } from "../../motion/primitives";
import { RollingText } from "../RollingText";
import { WingMark } from "../WingMark";

/* Founders: the two people on every project. Each card is a typographic
   portrait — monogram on the dark ground, the wing drifting in on hover —
   until real photographs replace it. */
export const Founders: React.FC = () => (
  <section id="founders" aria-labelledby="founders-heading" className="section-py editorial-gutter w-full bg-[#F5F3EF]">
    <div className="grid grid-cols-1 gap-8 pb-12 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-16">
      <Reveal className="flex flex-col gap-3 min-[810px]:col-span-4">
        <p className="type-micro text-[#6E6B64]">(02) Founders</p>
        <div className="flex items-baseline gap-2.5 pt-1">
          <span className="text-[22px] font-light leading-none tracking-[-0.02em] tabular-nums text-[#2A2926] min-[810px]:text-[26px]">
            02
          </span>
          <span className="type-micro text-[#8A867E]">Founders, every project</span>
        </div>
      </Reveal>
      <Reveal delay={0.06} className="min-[810px]:col-span-8">
        <h2 id="founders-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
          Two founders, on every project.{" "}
          <span className="text-[#6E6B64]">No account managers in between — the people on the first call do the work.</span>
        </h2>
      </Reveal>
    </div>

    <Stagger step={0.08} className="grid grid-cols-1 gap-x-3 gap-y-10 min-[810px]:grid-cols-12">
      <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
      {FOUNDERS.map((f) => (
        <StaggerItem key={f.name} className="group flex flex-col min-[810px]:col-span-4">
          <div className="relative aspect-[4/3] overflow-hidden bg-[#1C1B19] text-[#F5F3EF]">
            <span className="type-micro absolute left-4 top-4 text-[#F5F3EF]/60">Co-founder</span>
            <span className="absolute bottom-4 left-4 text-[44px] font-light leading-none tracking-[-0.04em] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
              {f.initials}
            </span>
            <WingMark
              className="absolute -right-[12%] top-[22%] w-[78%] text-[#F5F3EF]/[0.07] transition-[transform,color] duration-[1.1s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-[6%] group-hover:text-[#8E9A8B]/40"
            />
          </div>
          <div className="flex flex-col gap-1.5 border-b border-[#DEDAD3] py-5">
            <span className="text-[22px] leading-[1.15] tracking-[-0.02em] text-[#2A2926] min-[810px]:text-[24px]">{f.name}</span>
            <span className="type-small text-[#2A2926]">{f.role}</span>
            <span className="type-small text-[#6E6B64]">{f.line}</span>
          </div>
          <a
            href={`mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(`For ${f.firstName}`)}`}
            className="type-small inline-flex min-h-[44px] items-center gap-1.5 text-[#2A2926]"
          >
            <RollingText>Write to {f.firstName}</RollingText>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
        </StaggerItem>
      ))}
    </Stagger>
  </section>
);
