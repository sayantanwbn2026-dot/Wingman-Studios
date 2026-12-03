import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import React, { useRef } from "react";
import { ContactCta } from "../components/ContactCta";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { Faq } from "../components/Faq";
import { MaskedTitle, PageCover, SectionHead, TYPE, pad2 } from "../components/page/kit";
import { Plate } from "../components/Plate";
import { ProcessTrack } from "../components/ProcessTrack";
import { RollingText } from "../components/RollingText";
import { CASE_STUDIES } from "../data/caseStudies";
import { SERVICES, type ServiceItem } from "../data/studioData";
import { scrollToSection, useReducedMotion } from "../hooks/useStudioUtils";
import { EASE_EDITORIAL, Reveal, Stagger, StaggerItem } from "../motion/primitives";
import { linkProps } from "../router";

/* What each engagement looks like in practice. Timelines and starting
   prices are the ones the FAQ already gives. */
const DETAIL: Record<string, { timeline: string; from: string; caseSlug: string }> = {
  "01": { timeline: "8–12 weeks", from: "From €25k", caseSlug: "northbound" },
  "02": { timeline: "4–6 weeks", from: "From €18k", caseSlug: "kvartal" },
  "03": { timeline: "Quarterly", from: "Scoped in week one", caseSlug: "lett-health" },
  "04": { timeline: "Scoped in week one", from: "From €60k", caseSlug: "havn" },
};

const MODELS = [
  {
    title: "Fixed-scope project",
    text: "A defined outcome, a fixed price after the first week, and a launch date we hold ourselves to.",
    best: "Identities, sites, replatforms",
  },
  {
    title: "Monthly retainer",
    text: "After launch, or for growth work: a standing slot in our week and a monthly report that shows its working.",
    best: "Campaigns, iteration, SEO",
  },
  {
    title: "Inside your team",
    text: "We sit in your sprints and ship into your repo and your CMS from week one, handing over as we go.",
    best: "Design systems, product teams",
  },
];

const anchor = (s: ServiceItem) => `service-${s.number}`;

/* Services: four chapters, one per discipline, each with its photograph
   opening as you reach it and its details beside it — what you get, how
   long it takes, where it starts, and the case study that proves it. Then
   the process (the same pinned track as home), how we can work together,
   and the questions people ask before signing. */
export const ServicesPage: React.FC = () => {
  const reduced = useReducedMotion();
  return (
    <main id="main-content" className="w-full">
      <PageCover
        label="Services"
        context={["04 disciplines", "One team", "India"]}
        title="Four disciplines,"
        muted="one team."
        lead="Web, brand, growth and systems under one roof — so the website never quietly ignores the brand, and the marketing answers to the same numbers as everything else."
      >
        <nav aria-label="Services on this page" className="editorial-gutter pb-16 min-[810px]:pb-24">
          <ol className="grid grid-cols-1 border-t border-[#DEDAD3] min-[810px]:grid-cols-2 min-[1200px]:grid-cols-4">
            {SERVICES.map((s, i) => (
              <motion.li
                key={s.number}
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 + i * 0.06, ease: EASE_EDITORIAL }}
                className="border-b border-[#DEDAD3] min-[810px]:[&:nth-child(odd)]:border-r min-[1200px]:border-b-0 min-[1200px]:[&:not(:last-child)]:border-r"
              >
                <a
                  href={`#${anchor(s)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(anchor(s), reduced);
                  }}
                  className="group flex min-h-[120px] flex-col justify-between gap-6 p-4 text-[#2A2926] transition-colors duration-500 hover:bg-[#ECE9E3] min-[810px]:p-5"
                >
                  <span className="flex items-baseline justify-between">
                    <span className="type-micro tabular-nums text-[#A9A59D]">({s.number})</span>
                    <ArrowDownRight
                      className="h-4 w-4 text-[#8A867E] transition-transform duration-500 group-hover:translate-y-0.5 group-hover:text-[#2A2926]"
                      strokeWidth={1.5}
                    />
                  </span>
                  <span className="flex flex-col gap-1.5">
                    <span className={TYPE.item}>{s.title}</span>
                    <span className="type-micro text-[#8A867E]">{s.disciplines}</span>
                  </span>
                </a>
              </motion.li>
            ))}
          </ol>
        </nav>
      </PageCover>

      {SERVICES.map((s, i) => (
        <ErrorBoundary key={s.number}>
          <ServiceChapter s={s} dark={i % 2 === 1} />
        </ErrorBoundary>
      ))}

      <ErrorBoundary>
        <ProcessTrack />
      </ErrorBoundary>

      {/* Ways of working */}
      <section id="models" aria-labelledby="models-heading" className="section-py editorial-gutter w-full bg-[#F5F3EF]">
        <SectionHead
          id="models-heading"
          label="Working together"
          title="Three ways in."
          muted="Pick the one that fits how your team already works; we'll say so if another would suit you better."
        />
        <Stagger step={0.08} className="grid grid-cols-1 border-t border-[#DEDAD3] min-[810px]:grid-cols-3">
          {MODELS.map((m, i) => (
            <StaggerItem
              key={m.title}
              className="group flex flex-col justify-between gap-8 min-[810px]:min-h-[260px] min-[810px]:gap-10 border-b border-[#DEDAD3] p-5 transition-colors duration-500 hover:bg-[#ECE9E3] min-[810px]:p-7 min-[810px]:[&:not(:last-child)]:border-r"
            >
              <span className="type-micro tabular-nums text-[#A9A59D]">{pad2(i + 1)}</span>
              <div className="flex flex-col gap-3">
                <span className={`${TYPE.item} text-[#2A2926]`}>{m.title}</span>
                <span className="type-body max-w-[40ch] text-[#6E6B64]">{m.text}</span>
                <span className="type-micro pt-2 text-[#8A867E] transition-colors duration-300 group-hover:text-[#2A2926]">
                  Best for · {m.best}
                </span>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <ErrorBoundary>
        <Faq />
      </ErrorBoundary>
      <ErrorBoundary>
        <ContactCta />
      </ErrorBoundary>
    </main>
  );
};

/* One discipline. The photograph is pinned on the left and opens from the
   bottom as the chapter arrives; the details sit beside it. */
const ServiceChapter: React.FC<{ s: ServiceItem; dark: boolean }> = ({ s, dark }) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.25"] });
  const p = useSpring(scrollYProgress, { stiffness: 200, damping: 40, mass: 0.4 });
  const clip = useTransform(p, [0, 1], ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]);
  const imgScale = useTransform(p, [0, 1], [1.25, 1]);
  const d = DETAIL[s.number];
  const cs = CASE_STUDIES.find((c) => c.slug === d.caseSlug);

  const ink = dark ? "text-[#F5F3EF]" : "text-[#2A2926]";
  const soft = dark ? "text-[#F5F3EF]/60" : "text-[#6E6B64]";
  const faint = dark ? "text-[#F5F3EF]/45" : "text-[#A9A59D]";
  const line = dark ? "border-[#F5F3EF]/12" : "border-[#DEDAD3]";

  return (
    <section
      ref={ref}
      id={anchor(s)}
      aria-labelledby={`${anchor(s)}-title`}
      className={`section-py editorial-gutter w-full ${dark ? "bg-[#1C1B19]" : "bg-[#F5F3EF]"} ${ink}`}
    >
      <div className="grid grid-cols-1 gap-10 min-[1024px]:grid-cols-12 min-[1024px]:gap-3">
        <div className="min-[1024px]:col-span-5">
          <div className="min-[1024px]:sticky min-[1024px]:top-[96px]">
            <div className={`relative aspect-[4/5] overflow-hidden ${dark ? "bg-[#2A2926]" : "bg-[#ECE9E3]"}`}>
              <motion.div className="absolute inset-0" style={reduced ? undefined : { clipPath: clip }}>
                <Plate
                  src={s.previewImage}
                  alt={s.previewAlt}
                  tone={dark ? "dark" : "light"}
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="h-full w-full"
                  imgStyle={reduced ? undefined : { scale: imgScale }}
                />
              </motion.div>
            </div>
            <div className="flex items-baseline justify-between pt-3">
              <span className={`type-micro tabular-nums ${faint}`}>({s.number}) / 04</span>
              <span className={`type-micro ${soft}`}>{s.previewAlt}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-12 min-[1024px]:col-span-6 min-[1024px]:col-start-7">
          <div className="flex flex-col gap-6">
            <p className={`type-micro ${soft}`}>({s.number}) Service</p>
            <MaskedTitle as="h2" id={`${anchor(s)}-title`} text={s.title} />
            <Reveal>
              <p className={`type-lead max-w-[46ch] ${soft}`}>{s.description}</p>
            </Reveal>
          </div>

          {/* What you get */}
          <div>
            <Reveal>
              <p className={`type-micro pb-3 ${soft}`}>What you get</p>
            </Reveal>
            <Stagger step={0.06} className={`border-t ${line}`}>
              {s.deliverables.map((x, i) => (
                <StaggerItem key={x} y={8} className={`flex items-baseline gap-4 border-b ${line} py-4`}>
                  <span className={`type-micro tabular-nums ${faint}`}>{pad2(i + 1)}</span>
                  <span className="type-body">{x}</span>
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          {/* Specialisms */}
          <Reveal className="flex flex-wrap gap-2">
            {s.disciplines.split(" / ").map((x) => (
              <span key={x} className={`type-micro inline-flex min-h-[32px] items-center border px-3 ${line}`}>
                {x}
              </span>
            ))}
          </Reveal>

          {/* Facts */}
          <Reveal className={`grid grid-cols-2 border-t ${line}`}>
            {[
              { k: "Typical timeline", v: d.timeline },
              { k: "Investment", v: d.from },
            ].map((f, i) => (
              <div key={f.k} className={`flex flex-col gap-1.5 py-4 ${i === 1 ? `border-l ${line} pl-4` : ""}`}>
                <span className={`type-micro ${faint}`}>{f.k}</span>
                <span className="type-body">{f.v}</span>
              </div>
            ))}
          </Reveal>

          {/* Proof */}
          <Reveal className={`flex flex-col gap-3 border-t ${line} pt-6`}>
            <span className={TYPE.number}>{s.outcome.value}</span>
            <span className={`type-small max-w-[40ch] ${soft}`}>{s.outcome.label}</span>
            {cs ? (
              <a {...linkProps(`/work/${cs.slug}`)} className="type-small inline-flex min-h-[44px] items-center">
                <RollingText>{`Read the ${cs.title} case study →`}</RollingText>
              </a>
            ) : null}
          </Reveal>
        </div>
      </div>
    </section>
  );
};
