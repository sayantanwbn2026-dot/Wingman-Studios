import React, { useEffect, useState } from "react";
import { PageCover, TYPE, pad2 } from "../components/page/kit";
import { RollingText } from "../components/RollingText";
import { useContent } from "../cms/content";
import { fill } from "../cms/text";
import { CmsLink } from "../components/CmsLink";
import { scrollToSection, useReducedMotion } from "../hooks/useStudioUtils";
import { Reveal } from "../motion/primitives";


/* Legal: a short document with a pinned contents list that tracks where you
   are — the same 4/8 grid, body type at a comfortable measure. */
export const LegalPage: React.FC<{ doc: "privacy" | "terms" }> = ({ doc }) => {
  const content = useContent();
  const d = doc === "privacy" ? content.privacy : content.terms;
  const email = content.settings.email;
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }),
      { rootMargin: "-30% 0px -60% 0px" }
    );
    document.querySelectorAll("[data-legal-section]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [doc]);

  return (
    <main id="main-content" className="w-full">
      <PageCover label="Legal" context={d.context} title={d.title} muted={d.muted} lead={d.lead} />
      <section className="section-pb editorial-gutter w-full bg-[#F5F3EF]">
        <div className="grid grid-cols-1 gap-10 border-t border-[#DEDAD3] pt-12 min-[810px]:grid-cols-12 min-[810px]:gap-3">
          <nav aria-label={d.contentsLabel} className="min-[810px]:col-span-4">
            <ol className="flex flex-col min-[810px]:sticky min-[810px]:top-[96px]">
              {d.sections.map((s, i) => (
                <li key={i + s.heading}>
                  <a
                    href={`#legal-${i}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(`legal-${i}`, reduced);
                    }}
                    className={`type-small flex min-h-[40px] items-center gap-3 transition-colors duration-300 ${
                      i === active ? "text-[#2A2926]" : "text-[#6E6B64] hover:text-[#2A2926]"
                    }`}
                  >
                    <span className="type-micro tabular-nums">{pad2(i + 1)}</span>
                    {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="flex flex-col min-[810px]:col-span-7">
            {d.sections.map((s, i) => (
              <Reveal key={i + s.heading}>
                <article id={`legal-${i}`} data-legal-section data-index={i} className="flex flex-col gap-4 border-b border-[#DEDAD3] py-10 first:pt-0">
                  <h2 className={`${TYPE.item} text-[#2A2926]`}>
                    <span className="type-micro mr-3 align-middle tabular-nums text-[#A9A59D]">{pad2(i + 1)}</span>
                    {s.heading}
                  </h2>
                  {s.paragraphs.map((t, k) => (
                    <p key={k} className="type-body max-w-[62ch] text-[#6E6B64]">
                      {fill(t, { email })}
                    </p>
                  ))}
                </article>
              </Reveal>
            ))}
            {d.link.label ? (
              <CmsLink href={d.link.href} className="type-small mt-8 inline-flex min-h-[44px] w-fit items-center text-[#2A2926]">
                <RollingText>{d.link.label}</RollingText>
              </CmsLink>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
};
