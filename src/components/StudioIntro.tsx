import React from "react";
import { CAREER_HISTORY, STUDIO_PORTRAIT, srcSetFor } from "../data/studioData";
import {
  scrollToSection,
  useInViewReveal,
  useReducedMotion,
} from "../hooks/useStudioUtils";
import { ParallaxMedia } from "../motion/primitives";
import { linkProps } from "../router";
import { RollingText } from "./RollingText";

export const StudioIntro: React.FC = () => {
  const { ref, visible } = useInViewReveal<HTMLElement>(0.12);
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="studio-about"
      ref={ref}
      aria-labelledby="studio-about-heading"
      className="section-pb editorial-gutter w-full bg-[#F5F3EF]"
    >
      <div className="grid grid-cols-1 min-[810px]:grid-cols-12 gap-8 min-[810px]:gap-6 min-[1200px]:gap-10 items-start">
        {/* Left Rectangular Editorial Portrait (3:2 proportion) */}
        <div
          className="min-[810px]:col-span-6 w-full overflow-hidden bg-[#ECE9E3] aspect-[3/2]"
          style={{
            opacity: 1,
            transform: visible ? "translate3d(0,0,0)" : "translate3d(0,12px,0)",
            transition: reducedMotion
              ? "none"
              : "transform 820ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <ParallaxMedia distance={80} className="h-full w-full">
            <img
              src={STUDIO_PORTRAIT.src}
              srcSet={srcSetFor(STUDIO_PORTRAIT.src)}
              sizes="(min-width: 810px) 50vw, 100vw"
              alt={STUDIO_PORTRAIT.alt}
              loading="eager"
              decoding="async"
              draggable={false}
              className="h-full w-full select-none object-cover"
            />
          </ParallaxMedia>
        </div>

        {/* Right Studio Information & Career Rows */}
        <div
          className="min-[810px]:col-span-6 flex flex-col items-start gap-8"
          style={{
            opacity: visible ? 1 : 0.96,
            transform: visible ? "translate3d(0,0,0)" : "translate3d(0,12px,0)",
            transition: reducedMotion
              ? "none"
              : "opacity 700ms linear 90ms, transform 820ms cubic-bezier(0.22, 1, 0.36, 1) 90ms",
          }}
        >
          <h2 id="studio-about-heading" className="type-micro text-[#6E6B64]">
            (Studio)
          </h2>

          {/* Fills the column beside the portrait. The 46ch measure sits on the
              paragraphs: ch is relative to an element's own font, so on this
              16px wrapper it would cap the 32px lead text at about 424px. */}
          <div className="flex w-full flex-col gap-5">
            <p className="type-lead max-w-[46ch] text-[#2A2926]">
              We’re Wingman Studio — designers, engineers and marketers in one
              small team in India.
            </p>
            <p className="type-lead max-w-[46ch] text-[#6E6B64]">
              Founded in 2026, we build websites, brands and campaigns for
              companies that would rather have a partner than a vendor.
            </p>
          </div>

          {/* Aligned Career Rows with Fine Separators */}
          <div className="w-full border-t border-[#DEDAD3] mt-1">
            {CAREER_HISTORY.map((row) => (
              <div
                key={row.period}
                className="grid grid-cols-12 items-baseline gap-2 border-b border-[#DEDAD3] py-3.5"
              >
                <span className="col-span-4 type-micro tabular-nums text-[#8A867E]">
                  {row.period}
                </span>
                <span className="col-span-5 type-small text-[#2A2926]">
                  {row.role}
                </span>
                <span className="col-span-3 type-small text-right text-[#6E6B64]">
                  {row.location}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
            <a
              {...linkProps("/about")}
              className="type-small inline-flex min-h-[44px] items-center text-[#2A2926]"
            >
              <RollingText>The full story →</RollingText>
            </a>
            <a
              href="#contact-footer"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("contact-footer", reducedMotion);
              }}
              className="type-small inline-flex min-h-[44px] items-center text-[#6E6B64] hover:text-[#2A2926]"
            >
              <RollingText>Start a project →</RollingText>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
