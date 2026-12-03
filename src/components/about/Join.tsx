import { ArrowUpRight } from "lucide-react";
import React from "react";
import { Magnetic } from "@/components/ui/magnetic";
import { HIRING_STEPS } from "../../data/aboutData";
import { STUDIO_EMAIL } from "../../data/studioData";
import { Reveal, Stagger, StaggerItem } from "../../motion/primitives";
import { RollingText } from "../RollingText";

/* Join: honest about the state of hiring (nothing open right now), still
   useful — how we hire, in three steps, and the one address to write to.
   Freelancers for film, photography and copy are always welcome. */
export const Join: React.FC = () => (
  <section id="join" aria-labelledby="join-heading" className="section-pb editorial-gutter w-full bg-[#F5F3EF]">
    <div className="grid grid-cols-1 gap-10 border-t border-[#DEDAD3] pt-16 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pt-20">
      <Reveal className="flex flex-col gap-6 min-[810px]:col-span-4">
        <p className="type-micro text-[#6E6B64]">(06) Join</p>
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-[6px] w-[6px] rounded-full bg-[#A9A59D]" aria-hidden="true" />
          <span className="type-micro text-[#2A2926]">No open roles right now</span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-[6px] w-[6px] rounded-full bg-[#8E9A8B]" aria-hidden="true" />
          <span className="type-micro text-[#2A2926]">Collaborators always welcome</span>
        </div>
      </Reveal>

      <div className="flex flex-col gap-12 min-[810px]:col-span-8">
        <Reveal delay={0.06}>
          <h2 id="join-heading" className="type-editorial-lg max-w-[18ch] text-[#2A2926]">
            We hire slowly, <span className="text-[#A9A59D]">and for keeps.</span>
          </h2>
        </Reveal>

        <Stagger step={0.08} className="grid grid-cols-1 border-t border-[#DEDAD3] min-[810px]:grid-cols-3">
          {HIRING_STEPS.map((s, i) => (
            <StaggerItem
              key={s.title}
              className="flex flex-col gap-3 border-b border-[#DEDAD3] py-6 min-[810px]:border-b-0 min-[810px]:pr-5 min-[810px]:[&:not(:first-child)]:border-l min-[810px]:[&:not(:first-child)]:pl-5"
            >
              <span className="type-micro tabular-nums text-[#A9A59D]">0{i + 1}</span>
              <span className="text-[22px] leading-[1.15] tracking-[-0.02em] text-[#2A2926]">{s.title}</span>
              <span className="type-small text-[#6E6B64]">{s.text}</span>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={0.1} className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <Magnetic strength={0.2}>
            <a
              href={`mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent("Introducing myself")}`}
              data-cursor-label="Say hello"
              className="group/btn relative isolate inline-flex h-14 items-center gap-3 overflow-hidden bg-[#1C1B19] px-8 type-micro uppercase tracking-[0.08em] text-[#F5F3EF] transition-colors duration-500 hover:text-[#0D0D0C] before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-[#8E9A8B] before:transition-transform before:duration-500 before:ease-[cubic-bezier(0.22,1,0.36,1)] hover:before:scale-y-100 min-[810px]:h-16 min-[810px]:px-10"
            >
              Introduce yourself
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-500 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                strokeWidth={1.5}
              />
            </a>
          </Magnetic>
          <a
            href={`mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent("Freelance collaboration")}`}
            className="type-small inline-flex min-h-[44px] items-center text-[#2A2926]"
          >
            <RollingText>Freelance in film, photo or copy? →</RollingText>
          </a>
        </Reveal>
      </div>
    </div>
  </section>
);
