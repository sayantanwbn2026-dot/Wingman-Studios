import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useVelocity } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import React, { useState } from "react";
import { ContactCta } from "../components/ContactCta";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { ContextRow, SectionHead, TYPE, pad2 } from "../components/page/kit";
import { CountUp } from "../components/ui/count-up";
import { RollingText } from "../components/RollingText";
import { Plate } from "../components/Plate";
import { SiteWindow } from "../components/page/SiteTour";
import type { Project } from "../cms/types";
import { useContent } from "../cms/content";
import { smallImage } from "../cms/images";
import { fill, paren } from "../cms/text";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { EASE_EDITORIAL, Reveal, Stagger, StaggerItem } from "../motion/primitives";
import { linkProps, warmRoute } from "../router";

const thumb = smallImage;

/* Work masthead: the title and its promise ("measured after launch"), then
   the proof straight underneath — four figures that count in, one per case
   study, each a way into that study. Hovering a figure slides its cover in
   beside the project name. */
const WorkMasthead: React.FC = () => {
  const reduced = useReducedMotion();
  const { work, projects, archive, ui } = useContent();
  const tokens = { cases: pad2(projects.length), archive: pad2(archive.items.length) };
  return (
    <section id="top" aria-labelledby="page-heading" className="w-full bg-[#F5F3EF] pt-[72px] text-[#2A2926] min-[810px]:pt-[88px]">
      <ContextRow label="Work" context={work.context.map((t) => fill(t, tokens))} />
      {/* Set like the About cover: the statement in lead type on the right
          two-thirds, no display-size title. */}
      <div className="editorial-gutter grid grid-cols-1 gap-8 pb-14 pt-16 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-12 min-[810px]:pt-16 min-[810px]:[@media(min-height:880px)]:pb-16 min-[810px]:[@media(min-height:880px)]:pt-24">
        <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
        <div className="flex flex-col gap-5 min-[810px]:col-span-8">
          <Reveal>
            <h1 id="page-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
              {work.title}
            </h1>
          </Reveal>
          <Reveal delay={0.06}>
            <p className="type-lead max-w-[46ch] text-[#6E6B64]">
              {work.lead}
            </p>
          </Reveal>
        </div>
      </div>

      {work.ledger.show && work.ledger.items.length ? (
      <div className="editorial-gutter pb-16 min-[810px]:pb-20">
        <div className="mb-4 flex items-baseline justify-between">
          <p className="type-micro text-[#52694F]">{paren(work.ledger.label)}</p>
          <p className="type-micro hidden text-[#6E6B64] min-[810px]:block">{work.ledger.hint}</p>
        </div>
        <ol className="grid grid-cols-2 gap-x-3 gap-y-10 min-[1024px]:grid-cols-4">
          {work.ledger.items.map((l, i) => {
            const c = projects.find((x) => x.slug === l.slug);
            if (!c) return null;
            const r = l;
            return (
              <motion.li
                key={i + c.slug}
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.45 + i * 0.08, ease: EASE_EDITORIAL }}
              >
                <a
                  {...linkProps(`/work/${c.slug}`)}
                  data-cursor-label={ui.cursor.read}
                  aria-label={`${c.title}: ${l.prefix ?? ""}${r.value}${r.suffix ?? ""} ${r.label}. Read the case study`}
                  className="group relative flex h-full flex-col gap-5 pt-4 min-[810px]:gap-6 min-[810px]:pt-5"
                >
                  {/* Hairline that draws in, then thickens on hover */}
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[#DEDAD3]" />
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-px origin-left bg-[#2A2926] transition-[height] duration-300 group-hover:h-[2px]"
                    initial={reduced ? false : { scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 1.1, delay: 0.55 + i * 0.1, ease: EASE_EDITORIAL }}
                  />
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="type-micro tabular-nums text-[#716D66]">({pad2(i + 1)})</span>
                    <span className="type-micro truncate text-[#6E6B64]">{c.discipline}</span>
                  </span>
                  <span className="flex flex-col gap-2">
                    <CountUp
                      value={Number(r.value) || 0}
                      from={Number(l.from) || 0}
                      prefix={l.prefix}
                      suffix={r.suffix}
                      duration={2}
                      className="text-[clamp(48px,5vw,84px)] font-light leading-[0.85] tracking-[-0.06em] tabular-nums transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1"
                    />
                    <span className="type-small max-w-[26ch] text-[#6E6B64]">{r.label}</span>
                  </span>
                  <span className="relative mt-auto flex items-center justify-between gap-3 border-t border-[#DEDAD3] pt-3">
                    <span className="relative flex min-w-0 items-center">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 top-1/2 hidden h-10 w-8 -translate-y-1/2 overflow-hidden bg-[#ECE9E3] transition-[clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [clip-path:inset(0_100%_0_0)] group-hover:[clip-path:inset(0_0_0_0)] min-[1024px]:block"
                      >
                        <img src={thumb(c.cover)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                      </span>
                      <span className="truncate text-[17px] leading-tight tracking-[-0.01em] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] min-[810px]:text-[20px] min-[1024px]:group-hover:translate-x-11">
                        <RollingText>{c.title}</RollingText>
                      </span>
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#8A867E] transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#2A2926]"
                      strokeWidth={1.5}
                    />
                  </span>
                </a>
              </motion.li>
            );
          })}
        </ol>
      </div>
      ) : null}
    </section>
  );
};

type View = "list" | "grid";

/* Work: the index. Two views of the same four case studies — a list that
   reads like a contents page (a preview follows the pointer and leans into
   the direction of travel), and a grid of plates. Filtering dims what
   doesn't match in the list, so nothing jumps; the grid closes up around
   what's left. Below, the archive of smaller projects. */
/** A website project's home-page screenshot: the first picture on its page. */
const siteOf = (c: Project): string | null => {
  if (!/\bweb\b|website/i.test(`${c.discipline} ${c.coverCorner}`)) return null;
  for (const b of c.blocks) {
    if (b.hidden) continue;
    if (b.type === "image" && b.image) return b.image;
    if (b.type === "imagePair" && b.items[0]?.image) return b.items[0].image;
  }
  return null;
};

export const WorkPage: React.FC = () => {
  const reduced = useReducedMotion();
  const fine = useMediaQuery("(hover: hover) and (pointer: fine) and (min-width: 1024px)");
  const { work, projects: CASE_STUDIES, archive, ui } = useContent();
  const ARCHIVE = archive.items;
  const ALL = work.allFilter;
  const FILTERS = [ALL, ...Array.from(new Set(CASE_STUDIES.map((c) => c.discipline)))];
  const [filter, setFilter] = useState(ALL);
  // Opens on the grid everywhere (every cover visible); the list is one
  // click away on the toggle.
  const [view, setView] = useState<View>(work.defaultView === "list" ? "list" : "grid");
  const [hovered, setHovered] = useState<{ image: string; key: string } | null>(null);

  // Pointer preview: springs behind the cursor and tilts with horizontal speed.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 30, mass: 0.6 });
  const y = useSpring(my, { stiffness: 260, damping: 30, mass: 0.6 });
  const vx = useVelocity(x);
  const rotate = useTransform(vx, [-2400, 0, 2400], [-7, 0, 7], { clamp: true });

  const onMove = (e: React.PointerEvent) => {
    mx.set(e.clientX);
    my.set(e.clientY);
  };
  const enter = (e: React.PointerEvent, image: string, key: string) => {
    if (e.pointerType !== "mouse") return;
    if (!hovered) {
      x.jump(e.clientX);
      y.jump(e.clientY);
    }
    setHovered({ image, key });
  };

  const counts = FILTERS.map((f) => (f === ALL ? CASE_STUDIES.length : CASE_STUDIES.filter((c) => c.discipline === f).length));
  const shown = CASE_STUDIES.filter((c) => filter === ALL || c.discipline === filter);

  return (
    <main id="main-content" className="w-full">
      <WorkMasthead />

      <section
        id="index"
        aria-label="Case studies"
        className="section-pb editorial-gutter w-full bg-[#F5F3EF]"
        onPointerMove={onMove}
        onPointerLeave={() => setHovered(null)}
      >
        {/* Controls */}
        <Reveal className="flex flex-wrap items-center justify-between gap-4 border-t border-[#DEDAD3] pt-5">
          <div role="group" aria-label="Filter by discipline" className="flex flex-wrap gap-2">
            {FILTERS.map((f, i) => {
              const on = f === filter;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(f)}
                  className={`type-micro inline-flex min-h-[40px] cursor-pointer items-center gap-2 border px-3.5 transition-colors duration-300 ${
                    on ? "border-[#2A2926] bg-[#2A2926] text-[#F5F3EF]" : "border-[#DEDAD3] text-[#2A2926] hover:border-[#2A2926]"
                  }`}
                >
                  {f}
                  <span className={`tabular-nums ${on ? "text-[#F5F3EF]/60" : "text-[#6E6B64]"}`}>{counts[i]}</span>
                </button>
              );
            })}
          </div>
          <div role="group" aria-label="View" className="flex border border-[#DEDAD3]">
            {(["list", "grid"] as View[]).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`type-micro relative inline-flex min-h-[40px] min-w-[64px] cursor-pointer items-center justify-center px-3.5 capitalize transition-colors duration-300 ${
                  view === v ? "text-[#F5F3EF]" : "text-[#2A2926]"
                }`}
              >
                {view === v ? (
                  <motion.span
                    layoutId="view-pill"
                    className="absolute inset-0 bg-[#2A2926]"
                    transition={{ duration: reduced ? 0 : 0.5, ease: EASE_EDITORIAL }}
                  />
                ) : null}
                <span className="relative">{v === "list" ? work.listLabel : work.gridLabel}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <AnimatePresence mode="wait" initial={false}>
          {view === "list" ? (
            <motion.ol
              key="list"
              className="mt-8 border-t border-[#DEDAD3]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {CASE_STUDIES.map((c, i) => {
                const match = filter === ALL || c.discipline === filter;
                return (
                  <motion.li
                    key={c.slug}
                    initial={reduced ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: match ? 1 : 0.22, y: 0 }}
                    transition={{ duration: 0.7, delay: reduced ? 0 : i * 0.06, ease: EASE_EDITORIAL }}
                    aria-hidden={!match || undefined}
                    className="border-b border-[#DEDAD3]"
                  >
                    <a
                      {...linkProps(`/work/${c.slug}`)}
                      tabIndex={match ? undefined : -1}
                      data-cursor-label={ui.cursor.read}
                      onPointerEnter={(e) => {
                        warmRoute(`/work/${c.slug}`);
                        if (match) enter(e, c.cover, c.slug);
                      }}
                      onPointerLeave={() => setHovered(null)}
                      className="group grid grid-cols-12 items-baseline gap-x-3 gap-y-2 py-6 text-[#2A2926] min-[810px]:py-8"
                    >
                      <span className="type-micro col-span-2 tabular-nums text-[#716D66] min-[810px]:col-span-1">{pad2(i + 1)}</span>
                      <span className={`${TYPE.item} col-span-10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2 min-[810px]:col-span-4`}>
                        {c.title}
                      </span>
                      <span className="type-small col-span-10 col-start-3 text-[#2A2926] min-[810px]:col-span-2 min-[810px]:col-start-auto">
                        {c.discipline}
                      </span>
                      <span className="type-small col-span-10 col-start-3 text-[#6E6B64] min-[810px]:col-span-4 min-[810px]:col-start-auto">
                        {c.outcome}
                      </span>
                      <span className="type-micro col-span-1 hidden items-center justify-end gap-2 tabular-nums text-[#6E6B64] min-[810px]:flex">
                        {c.year}
                        <ArrowUpRight
                          className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100"
                          strokeWidth={1.5}
                        />
                      </span>
                    </a>
                  </motion.li>
                );
              })}
            </motion.ol>
          ) : (
            <motion.div
              key="grid"
              className="mt-8 grid grid-cols-1 gap-x-3 gap-y-12 min-[810px]:grid-cols-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <AnimatePresence mode="popLayout">
                {shown.map((c, i) => (
                  <motion.a
                    key={c.slug}
                    layout={!reduced}
                    {...linkProps(`/work/${c.slug}`)}
                    data-cursor-label={ui.cursor.read}
                    initial={reduced ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.7, delay: reduced ? 0 : i * 0.06, ease: EASE_EDITORIAL }}
                    className={`group flex flex-col text-[#2A2926] ${
                      i === shown.length - 1 && shown.length % 2 === 1 ? "min-[810px]:col-span-2" : i % 2 === 1 ? "min-[810px]:mt-24" : ""
                    }`}
                  >
                    <div className="relative">
                      <Plate
                        src={c.cover}
                        alt={c.coverAlt}
                        sizes={i === shown.length - 1 && shown.length % 2 === 1 ? "100vw" : "(min-width: 810px) 50vw, 100vw"}
                        className={`w-full ${i === shown.length - 1 && shown.length % 2 === 1 ? "aspect-[4/3] min-[810px]:aspect-[21/9]" : "aspect-[4/3]"}`}
                        imgClassName="transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                      />
                      {/* A website shows its own home page when you point at it. */}
                      {siteOf(c) ? (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 hidden place-items-center bg-[#ECE9E3] opacity-0 transition-opacity duration-500 [@media(hover:hover)]:grid [@media(hover:hover)]:group-hover:opacity-100"
                        >
                          <SiteWindow
                            src={siteOf(c) as string}
                            alt=""
                            address={c.liveUrl ? c.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "") : c.title}
                            sizes="(min-width: 810px) 40vw, 90vw"
                            className="w-[84%] translate-y-2 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
                          />
                        </div>
                      ) : null}
                    </div>
                    <div className="flex items-baseline justify-between gap-3 border-b border-[#DEDAD3] py-4">
                      <span className={TYPE.item}>{c.title}</span>
                      <span className="type-micro tabular-nums text-[#6E6B64]">
                        {c.discipline} · {c.year}
                      </span>
                    </div>
                    <span className="type-small pt-3 text-[#6E6B64]">{c.outcome}</span>
                  </motion.a>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Archive */}
      {work.archive.show && ARCHIVE.length ? (
      <section
        id="archive"
        aria-labelledby="archive-heading"
        className="section-pb editorial-gutter w-full bg-[#F5F3EF]"
        onPointerMove={onMove}
        onPointerLeave={() => setHovered(null)}
      >
        <SectionHead
          id="archive-heading"
          label={work.archive.label}
          title={work.archive.title}
          muted={work.archive.muted}
          className="border-t border-[#DEDAD3] pt-16 min-[810px]:pt-20"
        />
        <Stagger step={0.05} className="border-t border-[#DEDAD3]">
          {ARCHIVE.map((p, i) => (
            <StaggerItem key={i + p.title} y={10}>
              <div
                onPointerEnter={(e) => enter(e, p.image, p.title)}
                onPointerLeave={() => setHovered(null)}
                className="group grid grid-cols-12 items-baseline gap-x-3 gap-y-1 border-b border-[#DEDAD3] py-5 transition-colors duration-500 hover:bg-[#ECE9E3]"
              >
                <span className="type-micro col-span-2 tabular-nums text-[#716D66] min-[810px]:col-span-1">{pad2(i + 1)}</span>
                <span className="col-span-10 text-[20px] leading-[1.15] tracking-[-0.02em] text-[#2A2926] min-[810px]:col-span-4">
                  {p.title}
                </span>
                <span className="type-small col-span-10 col-start-3 text-[#2A2926] min-[810px]:col-span-3 min-[810px]:col-start-auto">
                  {p.discipline}
                </span>
                <span className="type-small col-span-10 col-start-3 text-[#6E6B64] min-[810px]:col-span-3 min-[810px]:col-start-auto">
                  {p.detail}
                </span>
                <span className="type-micro col-span-1 hidden text-right tabular-nums text-[#6E6B64] min-[810px]:block">{p.year}</span>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
      ) : null}

      {/* Pointer preview */}
      {fine && !reduced ? (
        <motion.div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[60]" style={{ x, y }}>
          <motion.div style={{ rotate }} className="-translate-x-1/2 -translate-y-1/2">
            <AnimatePresence>
              {hovered ? (
                <motion.div
                  key="preview"
                  className="relative h-[260px] w-[340px] overflow-hidden bg-[#ECE9E3]"
                  initial={{ clipPath: "inset(50% 50% 50% 50%)" }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                  exit={{ clipPath: "inset(50% 50% 50% 50%)" }}
                  transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
                >
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={hovered.key}
                      className="absolute inset-0"
                      initial={{ clipPath: "inset(100% 0 0 0)" }}
                      animate={{ clipPath: "inset(0% 0 0 0)", zIndex: 1 }}
                      exit={{ zIndex: 0, opacity: 1, transition: { duration: 0.55 } }}
                      transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
                    >
                      <Plate src={hovered.image} alt="" sizes="340px" eager className="h-full w-full" />
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      ) : null}

      <ErrorBoundary>
        <ContactCta />
      </ErrorBoundary>
    </main>
  );
};
