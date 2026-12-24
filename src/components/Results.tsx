import React from "react";
import { CountUp } from "@/components/ui/count-up";
import { useContent } from "../cms/content";
import { Reveal } from "../motion/primitives";
import { paren } from "../cms/text";

/* Results: four numbers that count up the first time they're seen, each with a
   hairline that draws in underneath. Hovering a cell warms its ground. */
export const Results: React.FC = () => {
  const { home, stats } = useContent();
  const rh = home.results;
  const STUDIO_STATS = stats.items;

  return (
    <section id="results" aria-labelledby="results-heading" className="section-py editorial-gutter w-full bg-[#F5F3EF]">
      <div className="grid grid-cols-1 gap-8 pb-12 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-16">
        <Reveal className="min-[810px]:col-span-4">
          <h2 id="results-heading" className="type-micro text-[#52694F]">
            {paren(rh.label)}
          </h2>
        </Reveal>
        <Reveal delay={0.06} className="min-[810px]:col-span-8">
          <p className="type-lead max-w-[46ch] text-[#2A2926]">
            {rh.title}{" "}
            <span className="text-[#6E6B64]">{rh.muted}</span>
          </p>
        </Reveal>
      </div>

      <div className="grid grid-cols-2 border-t border-[#DEDAD3] min-[1024px]:grid-cols-4">
        {STUDIO_STATS.map((stat, i) => (
          <Reveal
            key={i + stat.label}
            y={18}
            duration={0.8}
            delay={i * 0.08}
            className="group relative flex min-h-[220px] flex-col justify-between border-b border-[#DEDAD3] p-5 transition-colors duration-500 hover:bg-[#ECE9E3] min-[810px]:min-h-[280px] min-[810px]:p-7 [&:not(:last-child)]:border-r max-[1023px]:[&:nth-child(2n)]:border-r-0"
          >
            <div className="flex items-baseline justify-between">
              <span className="type-micro tabular-nums text-[#A9A59D]">0{i + 1}</span>
              <span className="type-micro text-right text-[#6E6B64] transition-colors duration-300 group-hover:text-[#2A2926]">
                {stat.note}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <CountUp
                value={Number(stat.value) || 0}
                prefix={stat.prefix}
                suffix={stat.suffix}
                className="block text-[clamp(56px,7vw,112px)] font-light leading-[0.85] tracking-[-0.06em] tabular-nums text-[#2A2926]"
              />
              <div className="relative h-[2px] w-full overflow-hidden bg-[#DEDAD3]">
                {/* Drawn in with its cell. */}
                <div className="wm-draw absolute inset-0 bg-[#8E9A8B]" />
              </div>
              <span className="type-small text-[#2A2926] max-[1023px]:min-h-[37px]">{stat.label}</span>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
};
