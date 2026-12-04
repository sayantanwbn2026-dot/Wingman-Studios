import { ArrowUpRight } from "lucide-react";
import React from "react";
import { useContent } from "../../cms/content";
import { fill, pad2, paren } from "../../cms/text";
import { Reveal, Stagger, StaggerItem } from "../../motion/primitives";
import { Plate } from "../Plate";
import { RollingText } from "../RollingText";
import { WingMark } from "../WingMark";

/* Founders: the people on every project. Each card shows a photograph when
   the CMS has one; otherwise a typographic portrait — monogram on the dark
   ground, the wing drifting in on hover. */
export const Founders: React.FC = () => {
  const { about, team, settings } = useContent();
  const fh = about.founders;
  const people = team.items;
  if (!people.length) return null;
  return (
    <section id="founders" aria-labelledby="founders-heading" className="section-py editorial-gutter w-full bg-[#F5F3EF]">
      <div className="grid grid-cols-1 gap-8 pb-12 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-16">
        <Reveal className="flex flex-col gap-3 min-[810px]:col-span-4">
          <p className="type-micro text-[#6E6B64]">{paren(fh.label)}</p>
          <div className="flex items-baseline gap-2.5 pt-1">
            <span className="text-[22px] font-light leading-none tracking-[-0.02em] tabular-nums text-[#2A2926] min-[810px]:text-[26px]">
              {pad2(people.length)}
            </span>
            <span className="type-micro text-[#6E6B64]">{fh.figureLabel}</span>
          </div>
        </Reveal>
        <Reveal delay={0.06} className="min-[810px]:col-span-8">
          <h2 id="founders-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
            {fh.title} <span className="text-[#6E6B64]">{fh.muted}</span>
          </h2>
        </Reveal>
      </div>

      <Stagger step={0.08} className="grid grid-cols-1 gap-x-3 gap-y-10 min-[810px]:grid-cols-12">
        <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
        {people.map((f, i) => (
          <StaggerItem
            key={i + f.name}
            className={`group flex flex-col min-[810px]:col-span-4 ${i > 1 && i % 2 === 0 ? "min-[810px]:col-start-5" : ""}`}
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-[#1C1B19] text-[#F5F3EF]">
              {f.photo ? (
                <Plate src={f.photo} alt={f.name} tone="dark" sizes="(min-width: 810px) 33vw, 100vw" className="absolute inset-0 h-full w-full" />
              ) : (
                <>
                  <span className="absolute bottom-4 left-4 text-[44px] font-light leading-none tracking-[-0.04em] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
                    {f.initials}
                  </span>
                  <WingMark className="absolute -right-[12%] top-[22%] w-[78%] text-[#F5F3EF]/[0.07] transition-[transform,color] duration-[1.1s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-[6%] group-hover:text-[#8E9A8B]/40" />
                </>
              )}
              {f.badge ? <span className="type-micro absolute left-4 top-4 text-[#F5F3EF]/70">{f.badge}</span> : null}
            </div>
            <div className="flex flex-col gap-1.5 border-b border-[#DEDAD3] py-5">
              <span className="text-[22px] leading-[1.15] tracking-[-0.02em] text-[#2A2926] min-[810px]:text-[24px]">{f.name}</span>
              <span className="type-small text-[#2A2926]">{f.role}</span>
              <span className="type-small text-[#6E6B64]">{f.line}</span>
            </div>
            <a
              href={`mailto:${f.email || settings.email}?subject=${encodeURIComponent(`For ${f.firstName}`)}`}
              className="type-small inline-flex min-h-[44px] items-center gap-1.5 text-[#2A2926]"
            >
              <RollingText>{fill(fh.writeLabel, { name: f.firstName })}</RollingText>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
};
