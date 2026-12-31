import React from "react";
import { useContent } from "../cms/content";
import { isExternal, profileLinks, safeHref, splitHref } from "../cms/text";
import { scrollToSection, useReducedMotion } from "../hooks/useStudioUtils";
import { Parallax } from "../motion/primitives";
import { BrandWordmark, RollingText } from "./RollingText";
import { linkProps } from "../router";

export const Footer: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const { settings, navigation, footer } = useContent();
  const social = profileLinks(settings.social);

  return (
    <footer
      id="contact-footer"
      aria-label={settings.studioName}
      className="w-full overflow-x-clip border-t border-[#DEDAD3] bg-[#F5F3EF] text-[#2A2926]"
    >
      {/* Practical Information Groups */}
      <div className="editorial-gutter">
        <div className="grid grid-cols-2 min-[810px]:grid-cols-12 gap-y-10 gap-x-4 py-12 min-[810px]:py-16">
          {/* Group 1: Studio Identity, Role, Location */}
          <div className="col-span-2 min-[810px]:col-span-6 flex flex-col gap-1.5">
            <p className="type-micro text-[#2A2926]">{settings.wordmarkSmall}</p>
            <a href={`mailto:${settings.email}`} className="type-small w-fit text-[#2A2926] pointer-fine:py-[3px] pointer-coarse:py-2">
              <RollingText>{settings.email}</RollingText>
            </a>
            <p className="type-small text-[#6E6B64]">{settings.location}</p>
          </div>

          {/* Group 2: Pages */}
          <div className="col-span-1 min-[810px]:col-span-2 flex flex-col gap-2.5">
            <p className="type-micro text-[#6E6B64]">{footer.pagesLabel}</p>
            <ul className="flex flex-col gap-0">
              {navigation.items.map((dest) => (
                <li key={dest.label}>
                  <a
                    {...(isExternal(dest.href) ? { href: safeHref(dest.href) } : linkProps(splitHref(dest.href).page, splitHref(dest.href).targetId))}
                    className="type-small inline-block text-[#2A2926] pointer-fine:py-[5px] pointer-coarse:py-[11px]"
                  >
                    <RollingText>{dest.label}</RollingText>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Group 3: Social (only real profiles) */}
          {social.length ? (
          <div className="col-span-1 min-[810px]:col-span-2 flex flex-col gap-2.5">
            <p className="type-micro text-[#6E6B64]">{footer.socialLabel}</p>
            <ul className="flex flex-col gap-0">
              {social.map((soc) => (
                <li key={soc.label}>
                  <a
                    href={safeHref(soc.href)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="type-small inline-block text-[#2A2926] pointer-fine:py-[5px] pointer-coarse:py-[11px]"
                  >
                    <RollingText>{soc.label}</RollingText>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          ) : null}

          {/* Group 4: Legal */}
          <div className="col-span-1 min-[810px]:col-span-2 min-[810px]:col-start-11 flex flex-col gap-2.5">
            <p className="type-micro text-[#6E6B64]">{footer.legalLabel}</p>
            <ul className="flex flex-col gap-0">
              {settings.legal.map((leg) => (
                <li key={leg.label}>
                  <a
                    {...linkProps(leg.href)}
                    className="type-small inline-block text-[#2A2926] pointer-fine:py-[5px] pointer-coarse:py-[11px]"
                  >
                    <RollingText>{leg.label}</RollingText>
                  </a>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>

      {/* Quiet Oversized Brand Treatment */}
      <Parallax distance={40} className="editorial-gutter pt-2 pb-8 min-[810px]:pb-6">
        <BrandWordmark text={settings.wordmark} fit className="text-[#2A2926]" />
      </Parallax>

      {/* Bottom Copyright & Back to Top Bar */}
      <div className="editorial-gutter flex items-center justify-between border-t border-[#DEDAD3] py-5">
        <p className="type-micro text-[#6E6B64]">{settings.copyright}</p>

        <button
          type="button"
          onClick={() => scrollToSection("top", reducedMotion)}
          className="type-micro -my-1 inline-flex min-h-[44px] cursor-pointer items-center text-[#2A2926]"
        >
          <RollingText>{footer.backToTop}</RollingText>
        </button>
      </div>
    </footer>
  );
};
