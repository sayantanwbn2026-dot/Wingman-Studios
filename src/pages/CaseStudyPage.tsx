import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import React, { useRef } from "react";
import { CountUp } from "@/components/ui/count-up";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { GRAPHIC_FOR_CASE, GraphicStory } from "../components/graphics";
import { ExpandingPlate, MaskedTitle, ScrubText, SectionHead, StickyChapters, TYPE, pad2 } from "../components/page/kit";
import { Plate } from "../components/Plate";
import { RollingText } from "../components/RollingText";
import { CASE_STUDIES, type CaseStudy } from "../data/caseStudies";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { EASE_EDITORIAL, ParallaxMedia, Reveal } from "../motion/primitives";
import { linkProps } from "../router";

/* A case study, told in the order the work happened: the cover and the
   numbers that matter up front, the brief, three moves pinned beside their
   photographs, the work at full size, what changed, what the client said —
   and the next project waiting at the bottom, so the story never dead-ends. */
export const CaseStudyPage: React.FC<{ slug: string }> = ({ slug }) => {
  const index = CASE_STUDIES.findIndex((c) => c.slug === slug);
  const c = CASE_STUDIES[index];
  const next = CASE_STUDIES[(index + 1) % CASE_STUDIES.length];

  return (
    <main id="main-content" className="w-full">
      <Cover c={c} index={index} />

      {/* Brief + approach */}
      <section id="brief" aria-labelledby="brief-heading" className="section-py editorial-gutter w-full bg-[#F5F3EF]">
        <SectionHead id="brief-heading" label="01 Brief" title="The brief." muted={c.brief} />
        <div className="grid grid-cols-1 gap-6 min-[810px]:grid-cols-12 min-[810px]:gap-3">
          <Reveal className="min-[810px]:col-span-4">
            <p className="type-micro text-[#6E6B64]">(Approach)</p>
          </Reveal>
          <div className="min-[810px]:col-span-8">
            <ScrubText text={c.approach} className="type-lead max-w-[46ch] text-[#2A2926]" />
          </div>
        </div>
      </section>

      {/* The work, played by scrolling */}
      {GRAPHIC_FOR_CASE[c.slug] ? (
        <ErrorBoundary>
          <GraphicStory
            graphic={GRAPHIC_FOR_CASE[c.slug]}
            id="in-motion"
            label="02 In motion"
            title="The work, in motion."
            muted="Scroll to play it through."
          />
        </ErrorBoundary>
      ) : null}

      {/* Process chapters */}
      <section id="process" aria-labelledby="process-heading" className="section-py editorial-gutter w-full bg-[#1C1B19] text-[#F5F3EF]">
        <SectionHead
          id="process-heading"
          label="03 Process"
          title="How it came together."
          muted="Three moves, in the order we made them."
          dark
        />
        <StickyChapters
          dark
          chapters={c.chapters.map((ch, i) => ({
            key: ch.title,
            image: ch.image,
            alt: ch.alt,
            kicker: ["First", "Then", "Finally"][i] ?? "",
            title: ch.title,
            text: ch.text,
          }))}
        />
      </section>

      <Gallery c={c} />

      {/* Results */}
      <section id="results" aria-labelledby="results-heading" className="section-py editorial-gutter w-full bg-[#F5F3EF]">
        <SectionHead id="results-heading" label="04 Results" title="What changed." muted="Measured after launch, not promised before it." />
        <div className="grid grid-cols-1 border-t border-[#DEDAD3] min-[810px]:grid-cols-3">
          {c.results.map((r, i) => (
            <ResultCell key={r.label} r={r} i={i} />
          ))}
        </div>
      </section>

      {/* Client voice */}
      {c.quote ? (
        <section aria-label="What the client said" className="section-pb editorial-gutter w-full bg-[#F5F3EF]">
          <div className="grid grid-cols-1 gap-8 border-t border-[#DEDAD3] pt-16 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pt-20">
            <Reveal className="min-[810px]:col-span-4">
              <p className="type-micro text-[#6E6B64]">(Client)</p>
            </Reveal>
            <figure className="flex flex-col gap-8 min-[810px]:col-span-8">
              <blockquote>
                <ScrubText text={`“${c.quote.quote}”`} className={`${TYPE.quote} max-w-[24ch] text-[#2A2926]`} dim={0.14} />
              </blockquote>
              <Reveal as="figcaption" className="flex items-baseline gap-3">
                <span className="type-small text-[#2A2926]">{c.quote.name}</span>
                <span className="type-micro text-[#8A867E]">
                  {c.quote.role}, {c.quote.company}
                </span>
              </Reveal>
            </figure>
          </div>
        </section>
      ) : null}

      <ErrorBoundary>
        <NextProject next={next} index={(index + 1) % CASE_STUDIES.length} />
      </ErrorBoundary>
    </main>
  );
};

/* Cover: where you are, the project name at the home page's heading size,
   the one-line story, the facts in a row, then the cover image opening up. */
const Cover: React.FC<{ c: CaseStudy; index: number }> = ({ c, index }) => {
  const reduced = useReducedMotion();
  const facts = [
    { label: "Client", value: c.client },
    { label: "Services", value: c.services.join(", ") },
    { label: "Duration", value: c.duration },
    { label: "Year", value: c.year },
  ];
  return (
    <section id="top" aria-labelledby="page-heading" className="w-full bg-[#F5F3EF] pt-[72px] min-[810px]:pt-[88px]">
      <div className="editorial-gutter grid grid-cols-2 gap-x-3 gap-y-2 min-[810px]:grid-cols-12">
        <a {...linkProps("/work")} className="type-micro inline-flex w-fit items-center gap-1.5 py-3 -my-3 text-[#6E6B64] hover:text-[#2A2926] min-[810px]:col-span-4">
          <ArrowLeft className="h-3 w-3" strokeWidth={1.5} />
          <RollingText>All work</RollingText>
        </a>
        <p className="type-micro text-right tabular-nums text-[#2A2926] min-[810px]:col-span-3 min-[810px]:text-left">
          Case {pad2(index + 1)} / {pad2(CASE_STUDIES.length)}
        </p>
        <p className="type-micro text-[#2A2926] min-[810px]:col-span-3">{c.discipline}</p>
        <p className="type-micro text-right tabular-nums text-[#2A2926] min-[810px]:col-span-2">{c.year}</p>
      </div>

      <div className="editorial-gutter grid grid-cols-1 gap-8 pb-12 pt-20 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-16 min-[810px]:pt-32">
        <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
        <div className="flex flex-col gap-8 min-[810px]:col-span-8">
          <MaskedTitle id="page-heading" text={c.title} onMount delay={0.1} className="text-[#2A2926]" />
          <Reveal delay={0.3}>
            <p className="type-lead max-w-[46ch] text-[#6E6B64]">{c.headline}</p>
          </Reveal>
        </div>
      </div>

      <dl className="editorial-gutter grid grid-cols-2 gap-x-3 pb-12 min-[810px]:grid-cols-12 min-[810px]:pb-16">
        <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
        {facts.map((f, i) => (
          <motion.div
            key={f.label}
            className="flex flex-col gap-1.5 border-t border-[#DEDAD3] py-4 min-[810px]:col-span-2"
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 + i * 0.06, ease: EASE_EDITORIAL }}
          >
            <dt className="type-micro text-[#8A867E]">{f.label}</dt>
            <dd className="type-small text-[#2A2926]">{f.value}</dd>
          </motion.div>
        ))}
      </dl>

      <ExpandingPlate src={c.cover} alt={c.coverAlt} fig="Fig. 01" corner={c.discipline} eager />
    </section>
  );
};

/* The work at full size: one plate across the whole screen, then a pair set
   off against each other, each drifting at its own speed. */
const Gallery: React.FC<{ c: CaseStudy }> = ({ c }) => (
  <section aria-label={`${c.title} — selected images`} className="w-full bg-[#F5F3EF] pb-3">
    <ParallaxMedia distance={90} className="h-[70svh] w-full bg-[#ECE9E3] min-[810px]:h-[100svh]">
      <Plate src={c.gallery.wide.image} alt={c.gallery.wide.alt} sizes="100vw" className="h-full w-full" />
    </ParallaxMedia>
    <div className="editorial-gutter grid grid-cols-1 gap-3 pt-3 min-[810px]:grid-cols-12">
      {c.gallery.pair.map((g, i) => (
        <figure key={g.alt} className={i === 0 ? "min-[810px]:col-span-7" : "min-[810px]:col-span-5 min-[810px]:mt-[18vh]"}>
          <ParallaxMedia distance={i === 0 ? 60 : 110} className={`w-full bg-[#ECE9E3] ${i === 0 ? "aspect-[4/5]" : "aspect-[3/4]"}`}>
            <Plate src={g.image} alt={g.alt} sizes="(min-width: 810px) 58vw, 100vw" className="h-full w-full" />
          </ParallaxMedia>
          <figcaption className="flex items-baseline gap-3 pt-3">
            <span className="type-micro tabular-nums text-[#A9A59D]">Fig. {pad2(i + 2 + c.chapters.length)}</span>
            <span className="type-small text-[#6E6B64]">{g.alt}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  </section>
);

/* The same cell as the home page's Results: count, rule, label. */
const ResultCell: React.FC<{ r: CaseStudy["results"][number]; i: number }> = ({ r, i }) => {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className="group relative flex min-h-[220px] flex-col justify-between border-b border-[#DEDAD3] p-5 transition-colors duration-500 hover:bg-[#ECE9E3] min-[810px]:min-h-[280px] min-[810px]:p-7 min-[810px]:[&:not(:last-child)]:border-r"
      initial={reduced ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, amount: 0.4 }}
      variants={{
        hidden: { opacity: 0, y: 18 },
        shown: { opacity: 1, y: 0, transition: { duration: 0.8, delay: i * 0.08, ease: EASE_EDITORIAL } },
      }}
    >
      <div className="flex items-baseline justify-between">
        <span className="type-micro tabular-nums text-[#A9A59D]">{pad2(i + 1)}</span>
        <span className="type-micro text-right text-[#8A867E] transition-colors duration-300 group-hover:text-[#2A2926]">{r.note}</span>
      </div>
      <div className="flex flex-col gap-3">
        <CountUp value={r.value} suffix={r.suffix} className={`block ${TYPE.number} text-[#2A2926]`} />
        <div className="relative h-px w-full overflow-hidden bg-[#DEDAD3]">
          <motion.div
            className="absolute inset-0 origin-left bg-[#2A2926]"
            variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1, transition: { duration: 1.4, delay: 0.2 + i * 0.1, ease: EASE_EDITORIAL } } }}
          />
        </div>
        <span className="type-small text-[#2A2926]">{r.label}</span>
      </div>
    </motion.div>
  );
};

/* Next project: the plate opens and the title rises as you reach the end of
   the page, and a rule fills to show you've arrived. One click carries on. */
const NextProject: React.FC<{ next: CaseStudy; index: number }> = ({ next, index }) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 180, damping: 36, mass: 0.4 });
  const clip = useTransform(p, [0, 1], ["inset(22% 18% 22% 18%)", "inset(0% 0% 0% 0%)"]);
  const imgScale = useTransform(p, [0, 1], [1.3, 1]);
  const titleY = useTransform(p, [0, 1], [80, 0]);

  return (
    <section ref={ref} aria-label="Next case study" className="w-full bg-[#1C1B19] text-[#F5F3EF]">
      <a {...linkProps(`/work/${next.slug}`)} data-cursor-label="Next" className="group relative block">
        <div className="editorial-gutter flex items-baseline justify-between pt-16 min-[810px]:pt-24">
          <span className="type-micro text-[#F5F3EF]/60">(Next case study)</span>
          <span className="type-micro tabular-nums text-[#F5F3EF]/60">
            {pad2(index + 1)} / {pad2(CASE_STUDIES.length)}
          </span>
        </div>
        <div className="relative mt-8 h-[78svh] w-full overflow-hidden min-[810px]:h-[92svh]">
          <motion.div className="absolute inset-0" style={reduced ? undefined : { clipPath: clip }}>
            <Plate
              src={next.cover}
              alt={next.coverAlt}
              tone="dark"
              sizes="100vw"
              className="h-full w-full"
              imgStyle={reduced ? undefined : { scale: imgScale }}
            />
            <span aria-hidden="true" className="absolute inset-0 bg-[#0D0D0C]/35 transition-colors duration-700 group-hover:bg-[#0D0D0C]/20" />
          </motion.div>
          <motion.div
            className="editorial-gutter absolute inset-x-0 bottom-0 flex flex-col gap-4 pb-8 min-[810px]:pb-12"
            style={reduced ? undefined : { y: titleY }}
          >
            <span className="type-micro text-[#F5F3EF]/80">{next.discipline}</span>
            <span className={`${TYPE.title} flex items-end justify-between gap-6`}>
              {next.title}
              <ArrowUpRight
                className="mb-2 h-8 w-8 shrink-0 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 min-[810px]:h-12 min-[810px]:w-12"
                strokeWidth={1}
              />
            </span>
            <span className="type-small max-w-[52ch] text-[#F5F3EF]/75">{next.outcome}</span>
          </motion.div>
        </div>
        <div className="editorial-gutter pb-6 pt-5">
          <div className="relative h-px w-full overflow-hidden bg-[#F5F3EF]/15">
            <motion.div className="absolute inset-0 origin-left bg-[#8E9A8B]" style={{ scaleX: reduced ? 1 : p }} />
          </div>
        </div>
      </a>
      <div className="editorial-gutter flex flex-wrap gap-x-8 pb-16 min-[810px]:pb-20">
        <a {...linkProps("/work")} className="type-small inline-flex min-h-[44px] items-center text-[#F5F3EF]/70 hover:text-[#F5F3EF]">
          <RollingText>All work →</RollingText>
        </a>
        <a {...linkProps("/contact")} className="type-small inline-flex min-h-[44px] items-center text-[#F5F3EF]/70 hover:text-[#F5F3EF]">
          <RollingText>Start a project like this →</RollingText>
        </a>
      </div>
    </section>
  );
};
