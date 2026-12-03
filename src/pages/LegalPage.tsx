import React, { useEffect, useState } from "react";
import { PageCover, TYPE, pad2 } from "../components/page/kit";
import { RollingText } from "../components/RollingText";
import { STUDIO_EMAIL } from "../data/studioData";
import { scrollToSection, useReducedMotion } from "../hooks/useStudioUtils";
import { Reveal } from "../motion/primitives";
import { linkProps } from "../router";

/* TEMPLATE TEXT — have it reviewed before relying on it. It describes what
   this site actually does today: no forms that post anywhere, no analytics,
   no cookies; one session flag for the intro; fonts and images from CDNs. */
const DOCS = {
  privacy: {
    title: "Privacy",
    muted: "in plain words.",
    lead: "What this website collects (very little), what happens to what you send us, and how to ask us to delete it.",
    sections: [
      {
        h: "What the site collects",
        p: [
          "This website does not use analytics, advertising trackers or cookies. It stores a single flag in your browser's session storage so the opening animation only plays once per visit; it disappears when you close the tab.",
          "Fonts are loaded from Fontshare and images from Framer's content delivery network. Like any website request, those providers receive your IP address and browser details in order to deliver the files.",
        ],
      },
      {
        h: "What you send us",
        p: [
          "The project brief on the contact page does not submit anywhere. It writes an email in your own email app, and nothing reaches us until you send it.",
          "When you email us, we keep the conversation to reply, to scope work and, if we work together, for our records. We do not sell it, share it for marketing, or add you to a mailing list.",
        ],
      },
      {
        h: "How long we keep it",
        p: ["Enquiries that don't become projects are deleted within twelve months. Project correspondence is kept for as long as the law requires us to keep business records."],
      },
      {
        h: "Your rights",
        p: [`You can ask what we hold about you, ask us to correct it, or ask us to delete it. Write to ${STUDIO_EMAIL} and we'll reply within a month.`],
      },
    ],
  },
  terms: {
    title: "Terms",
    muted: "of using this site.",
    lead: "The ground rules for this website. Project work is covered by its own written agreement, never by this page.",
    sections: [
      {
        h: "Using the site",
        p: ["You're welcome to browse, link to and share any page. Please don't copy the site's design, code or content wholesale, or use it to suggest an endorsement we haven't given."],
      },
      {
        h: "Work shown here",
        p: [
          "Case studies are published with our clients' permission. Names, logos and imagery belong to their owners and appear here only to describe work we did for them.",
        ],
      },
      {
        h: "Accuracy",
        p: [
          "We keep figures and descriptions accurate to the best of our knowledge at the time of writing. Prices and timelines on the site are typical, not quotes — every project is scoped and priced in writing.",
        ],
      },
      {
        h: "Contact",
        p: [`Questions about these terms: ${STUDIO_EMAIL}.`],
      },
    ],
  },
} as const;

/* Legal: a short document with a pinned contents list that tracks where you
   are — the same 4/8 grid, body type at a comfortable measure. */
export const LegalPage: React.FC<{ doc: "privacy" | "terms" }> = ({ doc }) => {
  const d = DOCS[doc];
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
      <PageCover label="Legal" context={["Last updated", "3 December 2026", "India"]} title={d.title} muted={d.muted} lead={d.lead} />
      <section className="section-pb editorial-gutter w-full bg-[#F5F3EF]">
        <div className="grid grid-cols-1 gap-10 border-t border-[#DEDAD3] pt-12 min-[810px]:grid-cols-12 min-[810px]:gap-3">
          <nav aria-label="Contents" className="min-[810px]:col-span-4">
            <ol className="flex flex-col min-[810px]:sticky min-[810px]:top-[96px]">
              {d.sections.map((s, i) => (
                <li key={s.h}>
                  <a
                    href={`#legal-${i}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(`legal-${i}`, reduced);
                    }}
                    className={`type-small flex min-h-[40px] items-center gap-3 transition-colors duration-300 ${
                      i === active ? "text-[#2A2926]" : "text-[#A9A59D] hover:text-[#6E6B64]"
                    }`}
                  >
                    <span className="type-micro tabular-nums">{pad2(i + 1)}</span>
                    {s.h}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="flex flex-col min-[810px]:col-span-7">
            {d.sections.map((s, i) => (
              <Reveal key={s.h}>
                <article id={`legal-${i}`} data-legal-section data-index={i} className="flex flex-col gap-4 border-b border-[#DEDAD3] py-10 first:pt-0">
                  <h2 className={`${TYPE.item} text-[#2A2926]`}>
                    <span className="type-micro mr-3 align-middle tabular-nums text-[#A9A59D]">{pad2(i + 1)}</span>
                    {s.h}
                  </h2>
                  {s.p.map((t) => (
                    <p key={t} className="type-body max-w-[62ch] text-[#6E6B64]">
                      {t}
                    </p>
                  ))}
                </article>
              </Reveal>
            ))}
            <a {...linkProps(doc === "privacy" ? "/terms" : "/privacy-policy")} className="type-small mt-8 inline-flex min-h-[44px] w-fit items-center text-[#2A2926]">
              <RollingText>{doc === "privacy" ? "Read the terms →" : "Read the privacy notice →"}</RollingText>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};
