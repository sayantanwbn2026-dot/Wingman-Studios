import { motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { CountUp } from "@/components/ui/count-up";
import { useContent } from "../cms/content";
import type {
  Block,
  BriefBlock,
  ChaptersBlock,
  GalleryBlock,
  ImageBlock,
  ImagePairBlock,
  MotionBlock,
  Project,
  QuoteBlock,
  ResultItem,
  ResultsBlock,
  TextBlock,
  VideoBlock,
} from "../cms/types";
import { CmsLink } from "../components/CmsLink";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { GRAPHICS, GraphicStory } from "../components/graphics";
import { ExpandingPlate, MaskedTitle, ScrubText, SectionHead, StickyChapters, TYPE, pad2 } from "../components/page/kit";
import { Plate } from "../components/Plate";
import { RollingText } from "../components/RollingText";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { trimStyle, useContentBox } from "../hooks/useContentBox";
import { SiteChapters, SiteTour } from "../components/page/SiteTour";
import { EASE_EDITORIAL, ParallaxMedia, Reveal, ScrubLayer, useReveal } from "../motion/primitives";
import { linkProps } from "../router";
import { paren } from "../cms/text";

/* A project page, built from the blocks arranged for it in the CMS: the
   cover and its facts, then each block in order (brief, the scroll-played
   drawing, chapters, images, text, results, the client's words, video), and
   the next project waiting at the bottom so the story never dead-ends. */
export const CaseStudyPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { projects } = useContent();
  const index = projects.findIndex((c) => c.slug === slug);
  const c = projects[index];
  if (!c) return null;
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;

  const blocks = c.blocks.filter((b) => !b.hidden);

  return (
    <main id="main-content" className="w-full">
      <Cover c={c} index={index} total={projects.length} />
      {runs(blocks).map((r, i) =>
        r.kind === "screens" ? (
          <ErrorBoundary key={`screens-${i}`}>
            <ScreensOrTour items={r.items} project={c} />
          </ErrorBoundary>
        ) : (
          <ErrorBoundary key={r.block.id || i}>
            <BlockView b={r.block} project={c} />
          </ErrorBoundary>
        )
      )}
      {next ? (
        <ErrorBoundary>
          <NextProject next={next} index={(index + 1) % projects.length} total={projects.length} />
        </ErrorBoundary>
      ) : null}
    </main>
  );
};

const BlockView: React.FC<{ b: Block; project: Project }> = ({ b, project }) => {
  switch (b.type) {
    case "brief":
      return <Brief b={b} />;
    case "motion":
      return <MotionStory b={b} />;
    case "chapters":
      return <Chapters b={b} project={project} />;
    case "gallery":
      return <Gallery b={b} title={project.title} />;
    case "image":
      return <SingleImage b={b} />;
    case "imagePair":
      return <ImagePair b={b} />;
    case "text":
      return <TextSection b={b} />;
    case "results":
      return <Results b={b} />;
    case "quote":
      return <Quote b={b} />;
    case "video":
      return <VideoSection b={b} />;
    default:
      return null;
  }
};

/* Cover: where you are, the project name at the home page's heading size,
   the one-line story, the facts in a row, then the cover image opening up. */
const Cover: React.FC<{ c: Project; index: number; total: number }> = ({ c, index, total }) => {
  const reduced = useReducedMotion();
  const L = useContent().work.caseStudy;
  return (
    <section id="top" aria-labelledby="page-heading" className="w-full bg-[#F5F3EF] pt-[72px] min-[810px]:pt-[88px]">
      <div className="editorial-gutter flex items-center justify-between gap-4">
        <a {...linkProps("/work")} className="type-micro -my-3 inline-flex min-h-[44px] w-fit items-center gap-1.5 text-[#6E6B64] hover:text-[#2A2926]">
          <ArrowLeft className="h-3 w-3" strokeWidth={1.5} />
          <RollingText>{L.backLabel}</RollingText>
        </a>
        <div className="flex items-center gap-5">
          {c.liveUrl ? (
            <a
              href={c.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="type-micro -my-3 inline-flex min-h-[44px] items-center gap-1.5 text-[#52694F] hover:text-[#2A2926]"
            >
              <RollingText>{L.liveLabel}</RollingText>
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
            </a>
          ) : null}
          <p className="type-micro tabular-nums text-[#2A2926]">
            {pad2(index + 1)} / {pad2(total)}
          </p>
        </div>
      </div>

      <div className="editorial-gutter grid grid-cols-1 gap-8 pb-12 pt-20 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-16 min-[810px]:pt-32">
        <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
        <div className="flex flex-col gap-8 min-[810px]:col-span-8">
          <MaskedTitle id="page-heading" text={c.title} delay={0.1} className="text-[#2A2926]" />
          {c.headline ? (
            <Reveal delay={0.3}>
              <p className="type-lead max-w-[46ch] text-[#6E6B64]">{c.headline}</p>
            </Reveal>
          ) : null}
        </div>
      </div>

      {c.facts.length ? (
        <dl className="editorial-gutter grid grid-cols-2 gap-x-3 pb-12 min-[810px]:grid-cols-12 min-[810px]:pb-16">
          <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
          {c.facts.map((f, i) => (
            <motion.div
              key={i + f.label}
              className={`flex flex-col gap-1.5 border-t border-[#DEDAD3] py-4 min-[810px]:col-span-2 ${i > 0 && i % 4 === 0 ? "min-[810px]:col-start-5" : ""}`}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.45 + i * 0.06, ease: EASE_EDITORIAL }}
            >
              <dt className="type-micro text-[#6E6B64]">{f.label}</dt>
              <dd className="type-small text-[#2A2926]">{f.value}</dd>
            </motion.div>
          ))}
        </dl>
      ) : null}

      {c.cover ? (
        <ExpandingPlate src={c.cover} alt={c.coverAlt} eager />
      ) : null}
    </section>
  );
};

const Brief: React.FC<{ b: BriefBlock }> = ({ b }) => (
  <section id={b.id} aria-labelledby={`${b.id}-heading`} className="section-py editorial-gutter w-full bg-[#F5F3EF]">
    <SectionHead id={`${b.id}-heading`} label={b.label ?? ""} title={b.title} muted={b.text} />
    {b.approach ? (
      <div className="grid grid-cols-1 gap-6 min-[810px]:grid-cols-12 min-[810px]:gap-3">
        <Reveal className="min-[810px]:col-span-4">
          <p className="type-micro text-[#52694F]">{paren(b.approachLabel)}</p>
        </Reveal>
        <div className="min-[810px]:col-span-8">
          <ScrubText text={b.approach} className="type-lead max-w-[46ch] text-[#2A2926]" />
        </div>
      </div>
    ) : null}
  </section>
);

const MotionStory: React.FC<{ b: MotionBlock }> = ({ b }) =>
  GRAPHICS[b.graphic] ? (
    <GraphicStory
      graphic={b.graphic}
      id={b.id || "in-motion"}
      label={b.label ?? ""}
      title={b.title}
      muted={b.muted}
      steps={b.steps}
      caption={b.caption}
    />
  ) : null;

const Chapters: React.FC<{ b: ChaptersBlock; project: Project }> = ({ b, project }) => {
  const dark = b.tone === "dark";
  const items = b.items.map((ch, i) => ({
    key: `${i}-${ch.title}`,
    image: ch.image,
    alt: ch.alt,
    kicker: ch.kicker,
    title: ch.title,
    text: ch.text,
  }));
  return (
    <section
      id={b.id}
      aria-labelledby={`${b.id}-heading`}
      className={`section-py editorial-gutter w-full ${dark ? "bg-[#1C1B19] text-[#F5F3EF]" : "bg-[#F5F3EF] text-[#2A2926]"}`}
    >
      <SectionHead id={`${b.id}-heading`} label={b.label ?? ""} title={b.title} muted={b.muted} dark={dark} />
      {/* A website is told beside the site itself; anything else keeps its photographs. */}
      {isWebsite(project) ? <SiteChapters chapters={items} project={project} dark={dark} /> : <StickyChapters dark={dark} chapters={items} />}
    </section>
  );
};

/* The work at full size: one plate across the whole screen, then a pair set
   off against each other, each drifting at its own speed. */
const Gallery: React.FC<{ b: GalleryBlock; title: string }> = ({ b, title }) => {
  return (
    <section aria-label={`${title} — selected images`} className="w-full bg-[#F5F3EF] pb-2">
      {b.wide?.image ? (
        <MediaFrame src={b.wide.image} alt={b.wide.alt} sizes="100vw" distance={90} className="h-[70svh] w-full min-[810px]:h-[100svh]" />
      ) : null}
      {b.pair.length ? (
        <div className="editorial-gutter grid grid-cols-1 gap-2 pt-2 min-[810px]:grid-cols-12">
          {b.pair.slice(0, 2).map((g, i) => (
            <figure key={i + g.image} className={i === 0 ? "min-[810px]:col-span-7" : "min-[810px]:col-span-5 min-[810px]:mt-[14vh]"}>
              <MediaFrame
                src={g.image}
                alt={g.alt}
                sizes={`(min-width: 810px) ${i === 0 ? 129 : 97}vw, 100vw`}
                distance={i === 0 ? 60 : 110}
                className={`w-full ${i === 0 ? "aspect-[4/5]" : "aspect-[3/4]"}`}
              />
              {b.captions ? (
                <figcaption className="flex items-baseline gap-3 pt-2">
                  <span className="type-micro text-[#6E6B64]">{g.alt}</span>
                </figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      ) : null}
    </section>
  );
};

const Caption: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;
  return (
    <figcaption className="editorial-gutter flex items-baseline gap-3 pt-2">
      <span className="type-micro text-[#6E6B64]">{text}</span>
    </figcaption>
  );
};

/* Pictures that follow one another are one chapter, not three blocks in a
   row: they are gathered up and composed together (see Screens). */
type Screen = { image: string; alt: string; caption: string };
type Run = { kind: "screens"; items: Screen[] } | { kind: "block"; block: Block };

const picturesIn = (b: Block): Screen[] => {
  if (b.type === "image" && b.image) return [{ image: b.image, alt: b.alt ?? "", caption: b.caption ?? "" }];
  if (b.type === "imagePair") return b.items.filter((g) => g.image).map((g) => ({ image: g.image, alt: g.alt ?? "", caption: g.caption ?? "" }));
  return [];
};

function runs(blocks: Block[]): Run[] {
  const out: Run[] = [];
  for (const b of blocks) {
    const pics = picturesIn(b);
    if (!pics.length) {
      out.push({ kind: "block", block: b });
      continue;
    }
    const last = out[out.length - 1];
    if (last && last.kind === "screens") last.items.push(...pics);
    else out.push({ kind: "screens", items: pics });
  }
  return out;
}

/** A website project: its pictures are screens of a site. */
const isWebsite = (p: Project) => /\bweb\b|website/i.test(`${p.discipline} ${p.coverCorner}`);

/* Websites get the pinned tour where there's room and a pointer to scroll
   with; everything else, and every phone, gets the composed chapter. */
const ScreensOrTour: React.FC<{ items: Screen[]; project: Project }> = ({ items, project }) => {
  const wide = useMediaQuery("(min-width: 1024px)");
  const fine = useMediaQuery("(pointer: fine)");
  const reduced = useReducedMotion();
  return isWebsite(project) && wide && fine && !reduced && items.length > 1 ? (
    <SiteTour items={items} project={project} />
  ) : (
    <Screens items={items} project={project} />
  );
};

/* A chapter of pictures: a quiet head, then a rhythm of one wide screen and
   a pair beside each other, each numbered. Beats the same big block over and
   over, and gives the page somewhere to breathe between them. */
const Screens: React.FC<{ items: Screen[]; project: Project }> = ({ items, project }) => {
  const L = useContent().work.caseStudy;
  const web = isWebsite(project);
  if (!items.length) return null;

  /* one wide, then two side by side, and round again */
  const rows: Screen[][] = [];
  for (let i = 0; i < items.length; ) {
    if (rows.length % 2 === 0) {
      rows.push([items[i]]);
      i += 1;
    } else {
      rows.push(items.slice(i, i + 2));
      i += 2;
    }
  }

  let n = 0;
  return (
    <section aria-label={L.screensLabel} className="w-full bg-[#ECE9E3] py-12 min-[810px]:py-20">
      <div className="editorial-gutter flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pb-7">
        <p className="type-micro text-[#52694F]">{paren(L.screensLabel)}</p>
        {project.liveUrl ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="type-micro inline-flex items-center gap-1.5 text-[#64615A] hover:text-[#2A2926]"
          >
            {project.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
            <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
          </a>
        ) : (
          <p className="type-micro tabular-nums text-[#64615A]">
            {pad2(items.length)} {items.length === 1 ? L.screenNoun : L.screensNoun}
          </p>
        )}
      </div>

      <div className="editorial-gutter flex flex-col gap-10 min-[810px]:gap-16">
        {rows.map((row, r) =>
          row.length === 1 ? (
            <ScreenFigure key={r} s={row[0]} n={++n} wide trim={web} />
          ) : (
            <div key={r} className="grid grid-cols-1 gap-10 min-[810px]:grid-cols-12 min-[810px]:gap-3">
              {row.map((s, i) => (
                <div key={i + s.image} className={i === 0 ? "min-[810px]:col-span-7" : "min-[810px]:col-span-5 min-[810px]:pt-[7vh]"}>
                  <ScreenFigure s={s} n={++n} trim={web} />
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </section>
  );
};

const ScreenFigure: React.FC<{ s: Screen; n: number; wide?: boolean; trim?: boolean }> = ({ s, n, wide, trim }) => (
  <figure className="flex flex-col">
    <MediaFrame
      src={s.image}
      alt={s.alt}
      sizes={wide ? "100vw" : "(min-width: 810px) 60vw, 100vw"}
      distance={wide ? 70 : 100}
      shape={wide ? [1.5, 1.9] : [0.95, 1.6]}
      trim={trim}
      className={`w-full bg-[#E4E0D9] ${wide ? "aspect-[16/9]" : "aspect-[3/2]"}`}
    />
    <figcaption className="flex items-baseline gap-3 border-t border-[#DEDAD3] pt-2.5">
      <span className="type-micro tabular-nums text-[#67645D]">{pad2(n)}</span>
      <span className="type-micro text-[#64615A]">{s.caption || s.alt}</span>
    </figcaption>
  </figure>
);

/** The picture's own width-to-height, held between the given bounds. */
function usePictureShape(src: string, shape?: [number, number]) {
  const [ar, setAr] = useState<number | null>(null);
  useEffect(() => {
    if (!shape || !src) return;
    let live = true;
    const img = new Image();
    img.onload = () => {
      if (live && img.naturalWidth && img.naturalHeight) setAr(img.naturalWidth / img.naturalHeight);
    };
    img.src = src;
    return () => {
      live = false;
    };
  }, [src, shape]);
  if (!shape || !ar) return null;
  return Math.min(shape[1], Math.max(shape[0], ar));
}

/* Every picture on a project page arrives the same way: a paper curtain in
   front of it wipes up the first time it reaches the screen, and the picture
   settles back from a little over size. It plays once — scrolling back up
   doesn't close it again — and nothing is clipped per frame (see DESIGN.md). */
const MediaFrame: React.FC<{
  src: string;
  alt: string;
  sizes: string;
  className: string;
  distance?: number;
  eager?: boolean;
  /** Narrowest and widest the frame may be; it otherwise takes the picture's
   *  own shape, so nothing is cropped harder than it has to be. */
  shape?: [number, number];
  /** A website screenshot: trim it to the window inside, so the site fills the frame. */
  trim?: boolean;
}> = ({ src, alt, sizes, className, distance = 60, eager, shape, trim }) => {
  const reduced = useReducedMotion();
  const ref = useReveal<HTMLDivElement>(!reduced);
  const aspect = usePictureShape(src, trim ? undefined : shape);
  const box = useContentBox(src, Boolean(trim));
  const ratio = box ? box.ratio : aspect;
  return (
    <div ref={ref} className={`wm-shot relative overflow-hidden bg-[#ECE9E3] ${className}`} style={ratio ? { aspectRatio: ratio } : undefined}>
      <ParallaxMedia distance={box ? 0 : distance} className="absolute inset-0">
        <Plate src={src} alt={alt} sizes={sizes} eager={eager} className="h-full w-full" imgClassName="wm-shot-img" imgStyle={box ? trimStyle(box) : undefined} />
      </ParallaxMedia>
      {reduced ? null : (
        <div aria-hidden="true" className="wm-shot-curtain pointer-events-none absolute inset-x-0 -bottom-px top-0 z-[2] bg-[#F5F3EF]" />
      )}
    </div>
  );
};

/* The line under a picture. */
const SingleImage: React.FC<{ b: ImageBlock }> = ({ b }) =>
  b.image ? (
    <figure className="w-full bg-[#F5F3EF] pb-2">
      {b.size === "full" ? (
        <MediaFrame src={b.image} alt={b.alt} sizes="100vw" distance={90} className="h-[70svh] w-full min-[810px]:h-[100svh]" />
      ) : (
        <div className="editorial-gutter">
          <MediaFrame src={b.image} alt={b.alt} sizes="100vw" className="aspect-[16/10] w-full" />
        </div>
      )}
      <Caption text={b.caption} />
    </figure>
  ) : null;

const ImagePair: React.FC<{ b: ImagePairBlock }> = ({ b }) => {
  if (!b.items.length) return null;
  return (
    <section aria-label="Images" className="editorial-gutter grid w-full grid-cols-1 gap-2 bg-[#F5F3EF] pb-2 pt-2 min-[810px]:grid-cols-2">
      {b.items.map((g, i) => (
        <figure key={i + g.image}>
          <MediaFrame
            src={g.image}
            alt={g.alt}
            sizes="(min-width: 810px) 111vw, 100vw"
            distance={i % 2 ? 90 : 50}
            className="aspect-[4/5] w-full"
          />
          {g.caption ? (
            <figcaption className="flex items-baseline gap-3 pt-2">
              <span className="type-micro text-[#6E6B64]">{g.caption}</span>
            </figcaption>
          ) : null}
        </figure>
      ))}
    </section>
  );
};

const TextSection: React.FC<{ b: TextBlock }> = ({ b }) => {
  const dark = b.tone === "dark";
  return (
    <section
      id={b.id}
      aria-labelledby={`${b.id}-heading`}
      className={`section-py editorial-gutter w-full ${dark ? "bg-[#1C1B19] text-[#F5F3EF]" : "bg-[#F5F3EF] text-[#2A2926]"}`}
    >
      <SectionHead id={`${b.id}-heading`} label={b.label ?? ""} title={b.title} muted={b.muted} dark={dark} />
      {b.body.length ? (
        <div className="grid grid-cols-1 gap-3 min-[810px]:grid-cols-12">
          <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
          <div className="flex flex-col gap-5 min-[810px]:col-span-7">
            {b.body.map((t, i) => (
              <Reveal key={i}>
                <p className={`type-body max-w-[62ch] ${dark ? "text-[#F5F3EF]/70" : "text-[#6E6B64]"}`}>{t}</p>
              </Reveal>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
};

const Results: React.FC<{ b: ResultsBlock }> = ({ b }) => (
  <section id={b.id} aria-labelledby={`${b.id}-heading`} className="section-py editorial-gutter w-full bg-[#F5F3EF]">
    <SectionHead id={`${b.id}-heading`} label={b.label ?? ""} title={b.title} muted={b.muted} />
    <div className={`grid grid-cols-1 border-t border-[#DEDAD3] ${b.items.length === 4 ? "min-[810px]:grid-cols-2 min-[1200px]:grid-cols-4" : b.items.length === 2 ? "min-[810px]:grid-cols-2" : "min-[810px]:grid-cols-3"}`}>
      {b.items.map((r, i) => (
        <ResultCell key={i + r.label} r={r} i={i} />
      ))}
    </div>
  </section>
);

/* The same cell as the home page's Results: count, rule, label. */
const ResultCell: React.FC<{ r: ResultItem; i: number }> = ({ r, i }) => {
  return (
    <Reveal
      y={18}
      duration={0.8}
      delay={i * 0.08}
      className="group relative flex min-h-[188px] flex-col justify-between border-b border-[#DEDAD3] px-0 py-5 transition-colors duration-500 hover:bg-[#ECE9E3] min-[810px]:min-h-[280px] min-[810px]:p-7 min-[810px]:[&:not(:last-child)]:border-r"
    >
      <div className="flex items-baseline justify-between">
        <span className="type-micro tabular-nums text-[#716D66]">{pad2(i + 1)}</span>
        <span className="type-micro text-right text-[#6E6B64] transition-colors duration-300 group-hover:text-[#2A2926]">{r.note}</span>
      </div>
      <div className="flex flex-col gap-3">
        <CountUp
          value={Number(r.value) || 0}
          from={Number(r.from) || 0}
          prefix={r.prefix}
          suffix={r.suffix}
          className={`block ${TYPE.number} text-[#2A2926]`}
        />
        <div className="relative h-px w-full overflow-hidden bg-[#DEDAD3]">
          <div className="wm-draw absolute inset-0 bg-[#2A2926]" />
        </div>
        <span className="type-small text-[#2A2926]">{r.label}</span>
      </div>
    </Reveal>
  );
};

const Quote: React.FC<{ b: QuoteBlock }> = ({ b }) =>
  b.quote ? (
    <section aria-label={b.label || "Quote"} className="section-pb editorial-gutter w-full bg-[#F5F3EF]">
      <div className="grid grid-cols-1 gap-8 border-t border-[#DEDAD3] pt-16 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pt-20">
        <Reveal className="min-[810px]:col-span-4">
          <p className="type-micro text-[#52694F]">{paren(b.label)}</p>
        </Reveal>
        <figure className="flex flex-col gap-8 min-[810px]:col-span-8">
          <blockquote>
            <ScrubText text={`“${b.quote}”`} className={`${TYPE.quote} max-w-[24ch] text-[#2A2926]`} dim={0.14} />
          </blockquote>
          <Reveal as="figcaption" className="flex flex-wrap items-baseline gap-3">
            <span className="type-small text-[#2A2926]">{b.name}</span>
            <span className="type-micro text-[#6E6B64]">{[b.role, b.company].filter(Boolean).join(", ")}</span>
          </Reveal>
        </figure>
      </div>
    </section>
  ) : null;

const VideoSection: React.FC<{ b: VideoBlock }> = ({ b }) =>
  b.src ? (
    <figure className="w-full bg-[#F5F3EF] pb-3">
      <div className="editorial-gutter">
        <video
          src={b.src}
          poster={b.poster || undefined}
          muted
          loop
          playsInline
          autoPlay
          controls
          preload="metadata"
          aria-label={b.caption || "Project video"}
          className="aspect-video w-full bg-[#1C1B19] object-cover"
        />
      </div>
      <Caption text={b.caption} />
    </figure>
  ) : null;

const ARRIVING = ["start end", "end end"] as const;

/* Next project: the plate opens and the title rises as you reach the end of
   the page, and a rule fills to show you've arrived. One click carries on. */
const NextProject: React.FC<{ next: Project; index: number; total: number }> = ({ next, index, total }) => {
  const reduced = useReducedMotion();
  const L = useContent().work.caseStudy;
  const ref = useRef<HTMLElement | null>(null);
  const arriving = { target: ref, offset: ARRIVING, spring: { stiffness: 180, damping: 36, mass: 0.4 } };
  // Four panels in the page's own colour draw back from the edges. Resizing a
  // clip would repaint the whole photograph on every step.
  const panel = "pointer-events-none absolute z-[1] bg-[#1C1B19]";

  return (
    <section ref={ref} aria-label={L.nextLabel} className="w-full bg-[#1C1B19] text-[#F5F3EF]">
      <a {...linkProps(`/work/${next.slug}`)} data-cursor-label="Next" className="group relative block">
        <div className="editorial-gutter flex items-baseline justify-between pt-16 min-[810px]:pt-24">
          <span className="type-micro text-[#8E9A8B]">{paren(L.nextLabel)}</span>
          <span className="type-micro tabular-nums text-[#F5F3EF]/60">
            {pad2(index + 1)} / {pad2(total)}
          </span>
        </div>
        <div className="relative mt-8 h-[78svh] w-full overflow-hidden min-[810px]:h-[92svh]">
          <div className="absolute inset-0">
            <Plate
              src={next.cover}
              alt={next.coverAlt}
              tone="dark"
              sizes="100vw"
              className="h-full w-full"
              move={{ ...arriving, scale: [1.3, 1] }}
            />
            <span aria-hidden="true" className="absolute inset-0 bg-[#0D0D0C]/35 transition-colors duration-700 group-hover:bg-[#0D0D0C]/20" />
            {!reduced ? (
              <>
                <ScrubLayer {...arriving} scaleY={[1, 0]} aria-hidden="true" className={`${panel} inset-x-0 -top-px h-[22%] origin-top`} />
                <ScrubLayer {...arriving} scaleY={[1, 0]} aria-hidden="true" className={`${panel} inset-x-0 -bottom-px h-[22%] origin-bottom`} />
                <ScrubLayer {...arriving} scaleX={[1, 0]} aria-hidden="true" className={`${panel} inset-y-0 -left-px w-[18%] origin-left`} />
                <ScrubLayer {...arriving} scaleX={[1, 0]} aria-hidden="true" className={`${panel} inset-y-0 -right-px w-[18%] origin-right`} />
              </>
            ) : null}
          </div>
          <ScrubLayer
            {...arriving}
            y={[80, 0]}
            className="editorial-gutter absolute inset-x-0 bottom-0 z-[2] flex flex-col gap-4 pb-8 min-[810px]:pb-12"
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
          </ScrubLayer>
        </div>
        <div className="editorial-gutter pb-6 pt-5">
          <div className="relative h-px w-full overflow-hidden bg-[#F5F3EF]/15">
            <ScrubLayer {...arriving} scaleX={[0, 1]} className="absolute inset-0 origin-left bg-[#8E9A8B]" />
          </div>
        </div>
      </a>
      <div className="editorial-gutter flex flex-wrap gap-x-8 pb-16 min-[810px]:pb-20">
        <a {...linkProps("/work")} className="type-small inline-flex min-h-[44px] items-center text-[#F5F3EF]/70 hover:text-[#F5F3EF]">
          <RollingText>{L.allWorkLink}</RollingText>
        </a>
        {L.startLink.label ? (
          <CmsLink href={L.startLink.href} className="type-small inline-flex min-h-[44px] items-center text-[#F5F3EF]/70 hover:text-[#F5F3EF]">
            <RollingText>{L.startLink.label}</RollingText>
          </CmsLink>
        ) : null}
      </div>
    </section>
  );
};
