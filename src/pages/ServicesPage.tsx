import { motion, useMotionValue } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import React, { useLayoutEffect, useRef, useState } from "react";
import { ContactCta } from "../components/ContactCta";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { Faq } from "../components/Faq";
import { ContextRow, MaskedTitle, SectionHead, TYPE, pad2 } from "../components/page/kit";
import { GRAPHICS, GRAPHIC_FOR_SERVICE, useScrubProgress } from "../components/graphics";
import { ProcessTrack } from "../components/ProcessTrack";
import { RollingText } from "../components/RollingText";
import { CASE_STUDIES } from "../data/caseStudies";
import { SERVICES, type ServiceItem } from "../data/studioData";
import { useMediaQuery } from "../hooks/useMediaQuery";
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

/* Services masthead: "one team" drawn literally. A single hairline runs
   across the page and splits into four, one branch per discipline, each
   ending on the link to that chapter. A faint signal keeps travelling down
   the branches; hovering a discipline lights its branch. Below 1024px the
   line runs down the left edge instead, with a tick into each discipline. */
const LINE_Y = 10;
const LINE_H = 72;

const ServicesMasthead: React.FC = () => {
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [geo, setGeo] = useState<{ w: number; xs: number[] } | null>(null);
  const [hot, setHot] = useState<number | null>(null);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const measure = () => {
      const r = wrap.getBoundingClientRect();
      if (!r.width) return;
      setGeo({ w: r.width, xs: itemRefs.current.map((li) => (li ? li.getBoundingClientRect().left - r.left + 20 : 0)) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  const TRUNK = 1.6;
  const branch = (x: number) => {
    const sx = Math.max(0, x - 64);
    return { sx, d: `M ${sx} ${LINE_Y} C ${x - 22} ${LINE_Y}, ${x} ${LINE_Y + 14}, ${x} ${LINE_Y + 42} L ${x} ${LINE_H}` };
  };

  return (
    <section id="top" aria-labelledby="page-heading" className="w-full bg-[#F5F3EF] pt-[72px] text-[#2A2926] min-[810px]:pt-[88px]">
      <ContextRow label="Services" context={["04 disciplines", "One team", "India"]} />
      {/* Set like the About cover: the statement in lead type on the right
          two-thirds, no display-size title. */}
      <div className="editorial-gutter grid grid-cols-1 gap-8 pb-14 pt-16 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-12 min-[810px]:pt-16 min-[810px]:[@media(min-height:880px)]:pb-16 min-[810px]:[@media(min-height:880px)]:pt-24">
        <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
        <div className="flex flex-col gap-5 min-[810px]:col-span-8">
          <Reveal>
            <h1 id="page-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
              Four disciplines, one team&nbsp;— web, brand, growth and systems under one roof.
            </h1>
          </Reveal>
          <Reveal delay={0.06}>
            <p className="type-lead max-w-[46ch] text-[#6E6B64]">
              So the website never quietly ignores the brand, and the marketing answers to the same numbers as everything else.
            </p>
          </Reveal>
        </div>
      </div>

      <nav aria-label="Services on this page" className="editorial-gutter pb-16 min-[810px]:pb-20">
        <p className="type-micro mb-3 text-[#6E6B64]">(One line, four ways in)</p>
        <div ref={wrapRef} className="relative">
          {/* The line (≥1024) */}
          {geo ? (
            <svg aria-hidden="true" width={geo.w} height={LINE_H} viewBox={`0 0 ${geo.w} ${LINE_H}`} className="hidden overflow-visible min-[1024px]:block">
              <motion.path
                d={`M 0 ${LINE_Y} H ${geo.w}`}
                fill="none"
                stroke="#DEDAD3"
                strokeWidth={1}
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: TRUNK, delay: 0.5, ease: [0.65, 0, 0.35, 1] }}
              />
              <motion.circle
                cx={3}
                cy={LINE_Y}
                r={3}
                fill="#2A2926"
                initial={reduced ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 0.4, ease: EASE_EDITORIAL }}
              />
              {geo.xs.map((x, i) => {
                const { sx, d } = branch(x);
                const at = 0.5 + TRUNK * Math.min(1, sx / geo.w) * 0.85;
                const lit = hot === i;
                return (
                  <g key={i}>
                    <motion.path
                      d={d}
                      fill="none"
                      stroke={lit ? "#2A2926" : "#DEDAD3"}
                      strokeWidth={1}
                      style={{ transition: "stroke 300ms ease" }}
                      initial={reduced ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.8, delay: at, ease: EASE_EDITORIAL }}
                    />
                    {!reduced ? (
                      <path
                        d={`M 0 ${LINE_Y} L ${sx} ${LINE_Y} ${d.replace(/^M [^C]+/, "")}`}
                        pathLength={100}
                        fill="none"
                        stroke="#2A2926"
                        strokeWidth={1.25}
                        strokeLinecap="round"
                        strokeDasharray="5 100"
                        className="wm-signal"
                        style={{ animationDelay: `${2.6 + i * 0.9}s` }}
                      />
                    ) : null}
                    <motion.circle
                      cx={x}
                      cy={LINE_H}
                      r={lit ? 4 : 3}
                      fill={lit ? "#2A2926" : "#8A867E"}
                      style={{ transition: "r 300ms ease, fill 300ms ease" }}
                      initial={reduced ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.4, delay: at + 0.6 }}
                    />
                  </g>
                );
              })}
            </svg>
          ) : (
            <div aria-hidden="true" className="hidden min-[1024px]:block" style={{ height: LINE_H }} />
          )}

          <ol className="relative grid grid-cols-1 pl-5 min-[1024px]:grid-cols-4 min-[1024px]:pl-0">
            {/* The line (<1024): down the left edge */}
            <motion.span
              aria-hidden="true"
              className="absolute bottom-[44px] left-0 top-0 w-px origin-top bg-[#DEDAD3] min-[1024px]:hidden"
              initial={reduced ? false : { scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 1.2, delay: 0.5, ease: [0.65, 0, 0.35, 1] }}
            />
            {SERVICES.map((s, i) => (
              <motion.li
                key={s.number}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.9 + i * 0.12, ease: EASE_EDITORIAL }}
                className="relative border-b border-[#DEDAD3] min-[1024px]:border-b-0 min-[1024px]:[&:not(:last-child)]:border-r"
              >
                <motion.span
                  aria-hidden="true"
                  className="absolute -left-5 top-[44px] h-px w-4 origin-left bg-[#DEDAD3] min-[1024px]:hidden"
                  initial={reduced ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.5, delay: 0.8 + i * 0.22, ease: EASE_EDITORIAL }}
                />
                <a
                  href={`#${anchor(s)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(anchor(s), reduced);
                  }}
                  onPointerEnter={() => setHot(i)}
                  onPointerLeave={() => setHot(null)}
                  onFocus={() => setHot(i)}
                  onBlur={() => setHot(null)}
                  className="group flex min-h-[96px] flex-col justify-between gap-5 px-4 py-5 text-[#2A2926] transition-colors duration-500 hover:bg-[#ECE9E3] min-[1024px]:min-h-[132px] min-[1024px]:p-5"
                >
                  <span className="flex items-baseline justify-between">
                    <span className="type-micro tabular-nums text-[#A9A59D] transition-colors group-hover:text-[#2A2926]">({s.number})</span>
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
        </div>
      </nav>
    </section>
  );
};

/* Services: four chapters, one per discipline, each with its photograph
   opening as you reach it and its details beside it — what you get, how
   long it takes, where it starts, and the case study that proves it. Then
   the process (the same pinned track as home), how we can work together,
   and the questions people ask before signing. */
export const ServicesPage: React.FC = () => {
  return (
    <main id="main-content" className="w-full">
      <ServicesMasthead />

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

/* One discipline. Its graphic is pinned on the left and plays as you read
   the chapter — the work drawing itself — with the details beside it. */
const ServiceChapter: React.FC<{ s: ServiceItem; dark: boolean }> = ({ s, dark }) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement | null>(null);
  const figRef = useRef<HTMLDivElement | null>(null);
  const wide = useMediaQuery("(min-width: 1024px)");
  // Wide screens: each chapter is one screen, and the drawing plays as the
  // chapter scrolls into place, finishing as it lines up with the viewport.
  // Phones: it plays as the drawing itself crosses the screen.
  const chapterP = useScrubProgress(ref, ["start 0.95", "start 0.05"]);
  const figureP = useScrubProgress(figRef, ["start 0.9", "end 0.4"]);
  const finished = useMotionValue(1);
  const progress = reduced ? finished : wide ? chapterP : figureP;
  const g = GRAPHICS[GRAPHIC_FOR_SERVICE[s.number]];
  const Graphic = g.C;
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
      className={`editorial-gutter w-full py-20 min-[810px]:py-28 min-[1024px]:py-0 ${dark ? "bg-[#1C1B19]" : "bg-[#F5F3EF]"} ${ink}`}
    >
      {/* ≥1024: one screen per chapter — drawing left, sized from the
          viewport height; everything else in a compact column right. */}
      <div className="grid grid-cols-1 gap-10 min-[1024px]:min-h-[100svh] min-[1024px]:grid-cols-12 min-[1024px]:items-center min-[1024px]:gap-3 min-[1024px]:pb-10 min-[1024px]:pt-[80px]">
        <div className="min-[1024px]:col-span-5">
          <div ref={figRef} className="svc-fit mx-auto">
            <Graphic progress={progress} tone={dark ? "dark" : "light"} />
            <div className="flex items-baseline justify-between pt-3">
              <span className={`type-micro tabular-nums ${faint}`}>({s.number}) / 04</span>
              <span className={`type-micro ${soft}`}>{g.caption}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-8 min-[1024px]:col-span-6 min-[1024px]:col-start-7 min-[1024px]:gap-7 min-[1024px]:[@media(max-height:800px)]:gap-5">
          <div className="flex flex-col gap-4 min-[1024px]:[@media(max-height:800px)]:gap-3">
            <p className={`type-micro ${soft}`}>({s.number}) Service</p>
            <MaskedTitle
              as="h2"
              id={`${anchor(s)}-title`}
              text={s.title}
              size="text-[clamp(34px,3.4vw,54px)] leading-[1] tracking-[-0.035em]"
            />
            <Reveal>
              <p className={`max-w-[52ch] text-[16px] leading-[1.5] tracking-[-0.005em] min-[1200px]:text-[17px] ${soft}`}>{s.description}</p>
            </Reveal>
          </div>

          {/* What you get */}
          <div>
            <Reveal>
              <p className={`type-micro pb-2.5 ${soft}`}>What you get</p>
            </Reveal>
            <Stagger step={0.06} className={`border-t ${line}`}>
              {s.deliverables.map((x, i) => (
                <StaggerItem key={x} y={8} className={`flex items-baseline gap-4 border-b ${line} py-3 min-[1024px]:[@media(max-height:800px)]:py-2`}>
                  <span className={`type-micro tabular-nums ${faint}`}>{pad2(i + 1)}</span>
                  <span className="type-body">{x}</span>
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          {/* Specialisms */}
          <Reveal className="flex flex-wrap gap-1.5">
            {s.disciplines.split(" / ").map((x) => (
              <span key={x} className={`type-micro inline-flex min-h-[28px] items-center border px-2.5 ${line}`}>
                {x}
              </span>
            ))}
          </Reveal>

          {/* Facts and proof, one row */}
          <Reveal className={`grid grid-cols-2 border-t ${line} min-[810px]:grid-cols-3`}>
            {[
              { k: "Typical timeline", v: d.timeline },
              { k: "Investment", v: d.from },
            ].map((f, i) => (
              <div key={f.k} className={`flex flex-col gap-1.5 py-4 pr-4 ${i === 1 ? `border-l ${line} pl-4` : ""}`}>
                <span className={`type-micro ${soft}`}>{f.k}</span>
                <span className="type-body">{f.v}</span>
              </div>
            ))}
            <div className={`col-span-2 flex flex-col gap-1.5 border-t ${line} py-4 min-[810px]:col-span-1 min-[810px]:border-l min-[810px]:border-t-0 min-[810px]:pl-4`}>
              <span className={`type-micro ${soft}`}>Proof</span>
              <span className="flex items-baseline gap-2.5">
                <span className="text-[28px] font-light leading-none tracking-[-0.04em] tabular-nums">{s.outcome.value}</span>
                <span className={`type-small ${soft}`}>{s.outcome.label}</span>
              </span>
            </div>
          </Reveal>

          {cs ? (
            <Reveal>
              <a {...linkProps(`/work/${cs.slug}`)} className="type-small -my-2 inline-flex min-h-[44px] w-fit items-center">
                <RollingText>{`Read the ${cs.title} case study →`}</RollingText>
              </a>
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
};
