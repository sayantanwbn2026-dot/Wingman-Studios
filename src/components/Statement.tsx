import React from "react";
import {
  scrollToSection,
  useInViewReveal,
  useReducedMotion,
} from "../hooks/useStudioUtils";
import { Parallax } from "../motion/primitives";
import { RollingText } from "./RollingText";

export const Statement: React.FC = () => {
  const { ref, visible } = useInViewReveal<HTMLElement>(0.15);
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="statement"
      ref={ref}
      aria-labelledby="statement-heading"
      className="section-py editorial-gutter w-full bg-[#F5F3EF]"
    >
      <div className="grid grid-cols-1 min-[810px]:grid-cols-12 gap-8 min-[810px]:gap-3 items-start">
        {/* Left Contextual Column */}
        <Parallax distance={34} className="min-[810px]:col-span-4">
        <div
          className="flex flex-col gap-3"
          style={{
            opacity: visible ? 1 : 0.96,
            transform: visible ? "translate3d(0,0,0)" : "translate3d(0,10px,0)",
            transition: reducedMotion
              ? "none"
              : "opacity 650ms linear, transform 750ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <p className="type-micro text-[#6E6B64]">(Studio)</p>
          <div className="flex items-baseline gap-2.5 pt-1">
            <span className="font-light text-[22px] min-[810px]:text-[26px] leading-none tracking-[-0.02em] tabular-nums text-[#2A2926]">
              06
            </span>
            <span className="type-micro text-[#8A867E]">
              People, one team
            </span>
          </div>
        </div>
        </Parallax>

        {/* Wider Right Statement Column */}
        <div
          className="min-[810px]:col-span-8 flex flex-col items-start gap-8"
          style={{
            opacity: visible ? 1 : 0.96,
            transform: visible ? "translate3d(0,0,0)" : "translate3d(0,12px,0)",
            transition: reducedMotion
              ? "none"
              : "opacity 700ms linear 80ms, transform 820ms cubic-bezier(0.22, 1, 0.36, 1) 80ms",
          }}
        >
          <h2
            id="statement-heading"
            className="type-lead max-w-[46ch] text-[#2A2926]"
          >
            <span className="text-[#2A2926]">
              Websites, brands and campaigns that do their job — and look like they meant to.
            </span>{" "}
            <span className="text-[#6E6B64]">
              We design and build sites, shape identities and run the marketing
              that puts them in front of the right people. One small team, start
              to finish.
            </span>
          </h2>

          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("studio-about", reducedMotion);
            }}
            className="type-small inline-flex min-h-[36px] items-center text-[#2A2926]"
          >
            <RollingText>More about us →</RollingText>
          </a>
        </div>
      </div>
    </section>
  );
};
