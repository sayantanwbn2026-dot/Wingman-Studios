import React, { useState } from "react";
import {
  LEGAL_LINKS,
  MENU_DESTINATIONS,
  SOCIAL_LINKS,
  STUDIO_EMAIL,
} from "../data/studioData";
import {
  scrollToSection,
  useInViewReveal,
  useReducedMotion,
} from "../hooks/useStudioUtils";
import { Parallax } from "../motion/primitives";
import { BrandWordmark, RollingText } from "./RollingText";
import { StudioClock } from "./StudioClock";
import { linkProps } from "../router";

export const Footer: React.FC = () => {
  const { ref, visible } = useInViewReveal<HTMLElement>(0.08);
  const reducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_EMAIL);
    } catch {
      // Clipboard fallback
      const textarea = document.createElement("textarea");
      textarea.value = STUDIO_EMAIL;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    setCopied(true);
    window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event("cursor-label-refresh"));
    });

    window.setTimeout(() => {
      setCopied(false);
      window.requestAnimationFrame(() => {
        window.dispatchEvent(new Event("cursor-label-refresh"));
      });
    }, 2200);
  };

  return (
    <footer
      id="contact-footer"
      ref={ref}
      aria-labelledby="footer-contact-heading"
      className="section-pt w-full overflow-x-clip border-t border-[#DEDAD3] bg-[#F5F3EF] text-[#2A2926]"
    >
      {/* Prominent Contact Invitation */}
      <div
        className="editorial-gutter flex flex-col items-start gap-6 min-[810px]:gap-8 pb-16 min-[810px]:pb-24"
        style={{
          opacity: visible ? 1 : 0.96,
          transform: visible ? "translate3d(0,0,0)" : "translate3d(0,12px,0)",
          transition: reducedMotion
            ? "none"
            : "opacity 700ms linear, transform 820ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <p className="type-micro text-[#6E6B64]">(Contact)</p>

        <div className="flex flex-col items-start gap-4 min-[810px]:gap-5">
          <h2 id="footer-contact-heading" className="type-display text-[#2A2926]">
            <a
              href={`mailto:${STUDIO_EMAIL}`}
              className="inline-block text-[#2A2926]"
            >
              Let’s work together.
            </a>
          </h2>

          <div className="flex flex-wrap items-baseline gap-4">
            <button
              type="button"
              onClick={handleCopyEmail}
              data-cursor-label={
                copied ? "Email address copied" : "Copy email address"
              }
              aria-label={`Copy email address ${STUDIO_EMAIL}`}
              className="group relative cursor-pointer text-left type-lead text-[#6E6B64] hover:text-[#2A2926] transition-colors pointer-coarse:py-2"
            >
              <span>
                {copied ? "Email address copied" : STUDIO_EMAIL}
              </span>
              <span
                aria-hidden="true"
                className="block h-[1px] w-full origin-left scale-x-0 bg-[#2A2926] transition-transform duration-300 ease-out group-hover:scale-x-100"
              />
            </button>

            <span role="status" aria-live="polite" className="sr-only">
              {copied ? "Email address copied to clipboard" : ""}
            </span>
          </div>
        </div>
      </div>

      {/* Practical Information Groups */}
      <div className="editorial-gutter">
        <div className="grid grid-cols-2 min-[810px]:grid-cols-12 gap-y-10 gap-x-4 border-t border-[#DEDAD3] py-12 min-[810px]:py-16">
          {/* Group 1: Studio Identity, Role, Location */}
          <div className="col-span-2 min-[810px]:col-span-4 flex flex-col gap-1.5">
            <p className="type-micro text-[#2A2926]">Wingman Studio®</p>
            <p className="type-small text-[#6E6B64]">Web, brand &amp; growth studio</p>
            <p className="type-small text-[#6E6B64]">India</p>
          </div>

          {/* Group 2: Pages */}
          <div className="col-span-1 min-[810px]:col-span-2 flex flex-col gap-2.5">
            <p className="type-micro text-[#8A867E]">Pages</p>
            <ul className="flex flex-col gap-1.5 pointer-coarse:gap-0">
              {MENU_DESTINATIONS.map((dest) => (
                <li key={dest.label}>
                  <a
                    {...linkProps(dest.page, dest.targetId)}
                    className="type-small inline-block text-[#2A2926] pointer-coarse:py-[11px]"
                  >
                    <RollingText>{dest.label}</RollingText>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Group 3: Social */}
          <div className="col-span-1 min-[810px]:col-span-2 flex flex-col gap-2.5">
            <p className="type-micro text-[#8A867E]">Social</p>
            <ul className="flex flex-col gap-1.5 pointer-coarse:gap-0">
              {SOCIAL_LINKS.map((soc) => (
                <li key={soc.label}>
                  <a
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="type-small inline-block text-[#2A2926] pointer-coarse:py-[11px]"
                  >
                    <RollingText>{soc.label}</RollingText>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Group 4: Legal */}
          <div className="col-span-1 min-[810px]:col-span-2 flex flex-col gap-2.5">
            <p className="type-micro text-[#8A867E]">Legal</p>
            <ul className="flex flex-col gap-1.5 pointer-coarse:gap-0">
              {LEGAL_LINKS.map((leg) => (
                <li key={leg.label}>
                  <a
                    {...linkProps(leg.href)}
                    className="type-small inline-block text-[#2A2926] pointer-coarse:py-[11px]"
                  >
                    <RollingText>{leg.label}</RollingText>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Group 5: India Local Time (IST) */}
          <div className="col-span-1 min-[810px]:col-span-2 flex flex-col min-[810px]:items-end gap-2.5">
            <p className="type-micro text-[#8A867E]">Local time</p>
            <p className="type-small tabular-nums text-[#2A2926]">
              IST <StudioClock withSeconds={false} />
            </p>
          </div>
        </div>
      </div>

      {/* Quiet Oversized Brand Treatment */}
      <Parallax distance={40} className="editorial-gutter pt-2 pb-4 min-[810px]:pb-6">
        <BrandWordmark text="WINGMAN STUDIO" fit className="text-[#2A2926]" />
      </Parallax>

      {/* Bottom Copyright & Back to Top Bar */}
      <div className="editorial-gutter flex items-center justify-between border-t border-[#DEDAD3] py-5">
        <p className="type-micro text-[#8A867E]">© 2026 Wingman Studio</p>

        <button
          type="button"
          onClick={() => scrollToSection("top", reducedMotion)}
          className="type-micro inline-flex min-h-[36px] cursor-pointer items-center text-[#2A2926]"
        >
          <RollingText>Back to top ↑</RollingText>
        </button>
      </div>
    </footer>
  );
};
