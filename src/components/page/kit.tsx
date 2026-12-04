import { motion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useReducedMotion } from "../../hooks/useStudioUtils";
import { EASE_EDITORIAL, Reveal } from "../../motion/primitives";
import { Plate } from "../Plate";
import { paren } from "../../cms/text";

/* The inner-page kit. Every size here is lifted from the home page so the
   whole site reads as one system:
   - TITLE: the home Services headings (92px desktop)
   - ITEM: project names in Selected works (28px desktop)
   - QUOTE: the Voices quotes (48px desktop)
   - NUMBER: the Results figures (112px desktop)
   Everything else is type-lead / type-body / type-small / type-micro. */

export const TYPE = {
  title: "text-[clamp(44px,5.4vw,92px)] leading-[0.92] tracking-[-0.045em]",
  item: "font-normal text-[20px] min-[810px]:text-[24px] min-[1200px]:text-[28px] leading-[1.15] tracking-[-0.02em]",
  quote: "text-[clamp(26px,3.3vw,48px)] leading-[1.12] tracking-[-0.03em]",
  number: "text-[clamp(56px,7vw,112px)] font-light leading-[0.85] tracking-[-0.06em] tabular-nums",
} as const;

export const pad2 = (n: number) => String(n).padStart(2, "0");

/* Words rise out of their own masks, one after another — the same reveal the
   home Services titles use. `onMount` plays it straight away (page covers);
   otherwise it waits for the heading to come into view. */
export const MaskedTitle: React.FC<{
  text: string;
  muted?: string;
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
  onMount?: boolean;
  delay?: number;
  /** Type size classes; defaults to TYPE.title. */
  size?: string;
}> = ({ text, muted, as = "h1", id, className = "", onMount = false, delay = 0, size = TYPE.title }) => {
  const reduced = useReducedMotion();
  const Tag = motion[as];
  const words = [
    ...text.split(" ").map((w) => ({ w, muted: false })),
    ...(muted ? muted.split(" ").map((w) => ({ w, muted: true })) : []),
  ];
  const trigger = onMount ? { animate: "shown" } : { whileInView: "shown", viewport: { once: true, amount: 0.3 } };
  return (
    <Tag
      id={id}
      className={`${size} ${className}`}
      initial={reduced ? false : "hidden"}
      {...trigger}
      variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.06, delayChildren: delay } } }}
    >
      {words.map(({ w, muted: m }, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-top">
          <motion.span
            className={`inline-block ${m ? "opacity-45" : ""}`}
            variants={{ hidden: { y: "105%" }, shown: { y: "0%", transition: { duration: 0.9, ease: EASE_EDITORIAL } } }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

/* The row of facts across the top of every page cover: (Label) on the
   left, then up to three facts on the 12-column grid. `live` marks the fact
   that's a live state (availability) with the sage dot. */
export const ContextRow: React.FC<{ label: string; context: string[]; dark?: boolean; live?: number }> = ({
  label,
  context,
  dark = false,
  live,
}) => (
  <div className="editorial-gutter grid grid-cols-2 gap-x-3 gap-y-2 min-[810px]:grid-cols-12">
    <p className={`type-micro min-[810px]:col-span-4 ${dark ? "text-[#F5F3EF]/60" : "text-[#6E6B64]"}`}>{paren(label)}</p>
    {context.map((c, i) => (
      <p
        key={i}
        className={`type-micro flex items-center gap-2 ${i % 2 === 0 ? "justify-end" : "justify-start"} ${
          i === context.length - 1 ? "min-[810px]:col-span-2 min-[810px]:justify-end" : "min-[810px]:col-span-3 min-[810px]:justify-start"
        }`}
      >
        {i === live ? (
          <span aria-hidden="true" className="relative inline-flex h-1.5 w-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#8E9A8B] opacity-60 motion-reduce:hidden" />
            <span className="relative h-1.5 w-1.5 rounded-full bg-[#8E9A8B]" />
          </span>
        ) : null}
        {c}
      </p>
    ))}
  </div>
);

/* Page cover, set like the About cover: the context row, then the title in
   lead type on the right two-thirds (its second half in grey) and the lead
   beneath it. No display-size type on any page opener. Used by the legal
   pages and the 404. */
export const PageCover: React.FC<{
  label: string;
  context: string[];
  title: string;
  muted?: string;
  lead?: React.ReactNode;
  children?: React.ReactNode;
  dark?: boolean;
}> = ({ label, context, title, muted, lead, children, dark = false }) => (
  <section
    id="top"
    aria-labelledby="page-heading"
    className={`w-full pt-[72px] min-[810px]:pt-[88px] ${dark ? "bg-[#1C1B19] text-[#F5F3EF]" : "bg-[#F5F3EF] text-[#2A2926]"}`}
  >
    <ContextRow label={label} context={context} dark={dark} />
    <div className="editorial-gutter grid grid-cols-1 gap-8 pb-14 pt-16 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-12 min-[810px]:pt-16 min-[810px]:[@media(min-height:880px)]:pb-16 min-[810px]:[@media(min-height:880px)]:pt-24">
      <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
      <div className="flex flex-col gap-5 min-[810px]:col-span-8">
        <Reveal>
          <h1 id="page-heading" className="type-lead max-w-[46ch]">
            {title}
            {muted ? <span className={dark ? "text-[#F5F3EF]/60" : "text-[#6E6B64]"}> {muted}</span> : null}
          </h1>
        </Reveal>
        {lead ? (
          <Reveal delay={0.06}>
            <div className={`type-lead max-w-[46ch] ${dark ? "text-[#F5F3EF]/60" : "text-[#6E6B64]"}`}>{lead}</div>
          </Reveal>
        ) : null}
      </div>
    </div>
    {children}
  </section>
);

/* Section head: (Label) on the left, the statement in lead type on the right. */
export const SectionHead: React.FC<{
  id?: string;
  label: string;
  title: string;
  muted?: string;
  count?: { value: string; text: string };
  dark?: boolean;
  className?: string;
}> = ({ id, label, title, muted, count, dark = false, className = "" }) => (
  <div className={`grid grid-cols-1 gap-8 pb-12 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-16 ${className}`}>
    <Reveal className="flex flex-col gap-3 min-[810px]:col-span-4">
      <p className={`type-micro ${dark ? "text-[#F5F3EF]/60" : "text-[#6E6B64]"}`}>{paren(label)}</p>
      {count ? (
        <div className="flex items-baseline gap-2.5 pt-1">
          <span className="text-[22px] font-light leading-none tracking-[-0.02em] tabular-nums min-[810px]:text-[26px]">
            {count.value}
          </span>
          <span className={`type-micro ${dark ? "text-[#F5F3EF]/60" : "text-[#6E6B64]"}`}>{count.text}</span>
        </div>
      ) : null}
    </Reveal>
    <Reveal delay={0.06} className="min-[810px]:col-span-8">
      <h2 id={id} className="type-lead max-w-[46ch]">
        {title}{" "}
        {muted ? <span className={dark ? "text-[#F5F3EF]/50" : "text-[#6E6B64]"}>{muted}</span> : null}
      </h2>
    </Reveal>
  </div>
);

/* A plate that opens from inset to full bleed as it rises into view, while
   the photograph settles inside it. Scale only, so it stays on the GPU. */
export const ExpandingPlate: React.FC<{
  src: string;
  alt: string;
  fig: string;
  corner?: string;
  caption?: { label: string; text: string; aside?: string };
  eager?: boolean;
}> = ({ src, alt, fig, corner, caption, eager }) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const p = useSpring(scrollYProgress, { stiffness: 200, damping: 40, mass: 0.4 });
  const frameScale = useTransform(p, [0, 1], [0.84, 1]);
  const imageScale = useTransform(p, [0, 1], [1.28, 1.02]);

  return (
    <div ref={ref} className="w-full overflow-hidden">
      <figure>
        <motion.div className="relative h-[72svh] w-full min-[810px]:h-[92svh]" style={reduced ? undefined : { scale: frameScale }}>
          <Plate
            src={src}
            alt={alt}
            sizes="100vw"
            eager={eager}
            className="h-full w-full"
            imgStyle={reduced ? undefined : { scale: imageScale }}
          />
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0D0D0C]/45 to-transparent" />
          <span aria-hidden="true" className="type-micro absolute left-4 top-4 text-[#F5F3EF] min-[810px]:left-5 min-[810px]:top-5">
            {paren(fig)}
          </span>
          {corner ? (
            <span aria-hidden="true" className="type-micro absolute right-4 top-4 text-[#F5F3EF] min-[810px]:right-5 min-[810px]:top-5">
              {corner}
            </span>
          ) : null}
        </motion.div>
        {caption ? (
          <figcaption className="editorial-gutter grid grid-cols-1 gap-3 pt-5 min-[810px]:grid-cols-12">
            <Reveal className="type-micro text-[#6E6B64] min-[810px]:col-span-4">{caption.label}</Reveal>
            <Reveal delay={0.05} className="type-small max-w-[52ch] text-[#2A2926] min-[810px]:col-span-6">
              {caption.text}
            </Reveal>
            {caption.aside ? (
              <Reveal delay={0.1} className="type-micro text-[#6E6B64] min-[810px]:col-span-2 min-[810px]:text-right">
                {caption.aside}
              </Reveal>
            ) : null}
          </figcaption>
        ) : null}
      </figure>
    </div>
  );
};

/* Text that brightens word by word as it scrolls through the middle of the
   screen — reading pace, set by the reader. */
export const ScrubText: React.FC<{ text: string; className?: string; dim?: number }> = ({ text, className = "", dim = 0.18 }) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLParagraphElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  if (reduced) return <p className={className}>{text}</p>;
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <ScrubWord key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} dim={dim}>
          {w}
          {i < words.length - 1 ? " " : ""}
        </ScrubWord>
      ))}
    </p>
  );
};

const ScrubWord: React.FC<{ progress: MotionValue<number>; range: [number, number]; dim: number; children: React.ReactNode }> = ({
  progress,
  range,
  dim,
  children,
}) => {
  const opacity = useTransform(progress, range, [dim, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
};

/* Sticky chapters: a photo pinned on the left while the chapters scroll on
   the right. Whichever chapter is mid-screen (or under the pointer) wipes its
   photo up over the last; scrolling back wipes it down again. On phones each
   chapter carries its own photo. */
export interface Chapter {
  key: string;
  image: string;
  alt: string;
  kicker: string;
  title: string;
  text: string;
  aside?: string;
}

export const StickyChapters: React.FC<{ chapters: Chapter[]; dark?: boolean }> = ({ chapters, dark = false }) => {
  const reduced = useReducedMotion();
  const wide = useMediaQuery("(min-width: 1024px)");
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }),
      { rootMargin: "-48% 0px -48% 0px" }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [wide]);

  const line = dark ? "border-[#F5F3EF]/12" : "border-[#DEDAD3]";
  const soft = dark ? "text-[#F5F3EF]/60" : "text-[#6E6B64]";
  const faint = dark ? "text-[#F5F3EF]/45" : "text-[#A9A59D]";
  const c = chapters[active];

  return (
    <div className="grid grid-cols-1 gap-3 min-[1024px]:grid-cols-12">
      {wide ? (
        <div className="col-span-5">
          <div className="sticky top-[96px]">
            <div className={`relative aspect-[4/5] overflow-hidden ${dark ? "bg-[#2A2926]" : "bg-[#ECE9E3]"}`} aria-hidden="true">
              {chapters.map((x, i) => (
                <motion.div
                  key={x.key}
                  className="absolute inset-0"
                  initial={false}
                  animate={{ clipPath: i <= active ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)" }}
                  transition={{ duration: reduced ? 0 : 0.9, ease: [0.76, 0, 0.24, 1] }}
                >
                  <Plate
                    src={x.image}
                    alt=""
                    tone={dark ? "dark" : "light"}
                    sizes="40vw"
                    className="h-full w-full"
                    imgClassName={`transition-transform duration-[1.4s] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      i === active || reduced ? "scale-100" : "scale-[1.12]"
                    }`}
                  />
                </motion.div>
              ))}
            </div>
            <div className="flex items-baseline justify-between pt-3">
              <span className={`type-micro tabular-nums ${faint}`}>
                Fig. {pad2(active + 1)} / {pad2(chapters.length)}
              </span>
              <span className={`type-micro ${soft}`}>{c.kicker}</span>
            </div>
          </div>
        </div>
      ) : null}

      <ol className={`border-t ${line} min-[1024px]:col-span-6 min-[1024px]:col-start-7`}>
        {chapters.map((x, i) => {
          const on = !wide || i === active;
          return (
            <li
              key={x.key}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-index={i}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              className={`relative border-b ${line} py-8 transition-opacity duration-500 min-[1024px]:flex min-[1024px]:min-h-[44svh] min-[1024px]:flex-col min-[1024px]:justify-center min-[1024px]:py-14`}
              style={{ opacity: on ? 1 : 0.32 }}
            >
              {!wide ? (
                <Plate src={x.image} alt={x.alt} tone={dark ? "dark" : "light"} sizes="100vw" className="mb-6 aspect-[16/10] w-full" />
              ) : (
                <span className="sr-only">{x.alt}</span>
              )}
              <div className="flex flex-col gap-3">
                <span className={`type-micro tabular-nums ${faint}`}>
                  {pad2(i + 1)} — {x.kicker}
                </span>
                <h3 className={TYPE.item}>{x.title}</h3>
                <p className={`type-body max-w-[46ch] ${soft}`}>{x.text}</p>
                {x.aside ? <p className={`type-micro ${faint}`}>{x.aside}</p> : null}
              </div>
              <motion.span
                aria-hidden="true"
                className="absolute left-0 top-0 hidden h-[2px] w-full origin-left bg-[#8E9A8B] min-[1024px]:block"
                initial={false}
                animate={{ scaleX: i === active ? 1 : 0 }}
                transition={{ duration: reduced ? 0 : 0.7, ease: EASE_EDITORIAL }}
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
};
