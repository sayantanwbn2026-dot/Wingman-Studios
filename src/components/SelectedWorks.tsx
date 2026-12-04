import React, { useRef, useState } from "react";
import { linkProps, warmRoute } from "../router";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useContent } from "../cms/content";
import { smallImage, srcSetFor } from "../cms/images";

interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  year: string;
  category: string;
  description: string;
  image: string;
  alt: string;
}
import {
  useInViewReveal,
  useReducedMotion,
} from "../hooks/useStudioUtils";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ParallaxMedia } from "../motion/primitives";
import { RollingText } from "./RollingText";
import { Showreel } from "./Showreel";

interface ProjectPlateProps {
  project: ProjectItem;
  index: number;
}

const ProjectPresentation: React.FC<ProjectPlateProps> = ({
  project,
  index,
}) => {
  const viewLabel = useContent().ui.cursor.view;
  const { ref, visible } = useInViewReveal<HTMLElement>(0.12);
  const reducedMotion = useReducedMotion();
  const articleRef = useRef<HTMLElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  // The sharp plate rises a little faster than the page, the blurred backdrop
  // behind it lags — that difference is what reads as depth.
  const { scrollYProgress } = useScroll({
    target: articleRef,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 42,
    mass: 0.35,
    restDelta: 0.001,
  });
  // Phones get a shorter travel: the plate shares the card with the text
  // below it and must never ride over it.
  const phone = useMediaQuery("(max-width: 809px)");
  const travel = useRef(56);
  travel.current = phone ? 22 : 56;
  const plateY = useTransform(smooth, (v) => travel.current * (1 - 2 * v));

  const setRefs = (node: HTMLElement | null) => {
    ref.current = node;
    articleRef.current = node;
  };
  const [hovered, setHovered] = useState(false);
  // The pointer drift is written straight to the plate. Holding it in state
  // re-rendered the whole project (parallax layers included) on every mousemove.
  const plateRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const writeOffset = (x: number, y: number) => {
    if (plateRef.current) {
      plateRef.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (reducedMotion || e.pointerType === "touch" || !visible) return;
    const rect = rectRef.current ?? e.currentTarget.getBoundingClientRect();
    rectRef.current = rect;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    writeOffset(nx * 10, ny * 10);
  };

  // The backdrop is blurred by 56px, so full resolution is wasted decode time
  // and makes the blur far more expensive to rasterise.
  const backdropSrc = smallImage(project.image);

  const handlePointerLeave = () => {
    setHovered(false);
    rectRef.current = null;
    if (visible) writeOffset(0, 0);
  };

  return (
    <article
      ref={setRefs}
      className="relative w-full [--plate-w:min(34vw,340px)] min-[1200px]:[--plate-w:min(28vw,410px)] h-[78svh] min-h-[540px] max-h-[760px] min-[810px]:max-h-none min-[810px]:h-[100svh] min-[810px]:min-h-[680px] overflow-hidden bg-[#1C1B19] text-[#F5F3EF]"
    >
      <a
        {...linkProps(project.slug)}
        data-cursor-label={viewLabel}
        onPointerEnter={(e) => {
          warmRoute(project.slug);
          rectRef.current = e.currentTarget.getBoundingClientRect();
          setHovered(true);
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        aria-label={`${project.title} (${project.year}) — ${project.category}`}
        className="group relative flex h-full w-full flex-col items-center justify-center outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#F5F3EF] min-[810px]:flex-row"
      >
        {/* Diffuse Blurred Photographic Atmosphere (enlarged so soft edges stay outside frame) */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <ParallaxMedia distance={90} className="absolute inset-0">
            {/* Blurred at a quarter of the size and scaled back up: the same
                soft field for a sixteenth of the filter cost, which is what
                kept scrolling smooth on phones. */}
            <div className="absolute left-0 top-0 h-1/4 w-1/4 origin-top-left" style={{ transform: "scale(4)" }}>
              <img
                src={backdropSrc}
                alt=""
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className="h-full w-full select-none object-cover"
                style={{
                  transform: "scale(1.3)",
                  filter: "blur(14px) brightness(0.68) saturate(1.08)",
                }}
              />
            </div>
          </ParallaxMedia>
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(13,13,12,0.12) 0%, rgba(13,13,12,0.06) 55%, rgba(13,13,12,0.38) 100%)",
            }}
          />
        </div>

        {/* Central Sharp Portrait Editorial Plate (zero border radius, no shadow, warm placeholder surface) */}
        <motion.div
          className="parallax-layer relative z-10 flex min-h-0 w-full flex-1 items-center justify-center pt-14 min-[810px]:w-auto min-[810px]:flex-none min-[810px]:pt-0"
          style={reducedMotion ? undefined : { y: plateY }}
        >
        <div
          ref={plateRef}
          data-project-index={index}
          className="relative z-10 aspect-[3/4] h-auto max-h-full w-[66vw] max-w-[300px] overflow-hidden bg-[#ECE9E3] min-[810px]:max-h-none min-[810px]:w-[var(--plate-w)] min-[810px]:max-w-none"
          style={{
            opacity: 1,
            transform: visible ? undefined : "translate3d(0, 14px, 0)",
            transition: reducedMotion
              ? "none"
              : hovered
              ? "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)"
              : "transform 850ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <img
            src={project.image}
            srcSet={srcSetFor(project.image)}
            /* The 3:4 plate crops a 16:9 frame, so the source must be ~1.8x
               wider than the plate itself to stay sharp. */
            sizes="(min-width: 1200px) 740px, (min-width: 810px) 610px, 560px"
            alt={project.alt}
            loading={index === 0 ? "eager" : "lazy"}
            fetchPriority={index === 0 ? "high" : "low"}
            decoding="async"
            draggable={false}
            onLoad={() => setLoaded(true)}
            className="h-full w-full select-none object-cover"
            style={{
              opacity: loaded ? 1 : 0.99,
              transform:
                hovered && !reducedMotion ? "scale(1.035)" : "scale(1)",
              transition: reducedMotion
                ? "none"
                : "transform 720ms cubic-bezier(0.22, 1, 0.36, 1), opacity 400ms linear",
            }}
          />
        </div>
        </motion.div>

        {/* Flanking Title (Left) & Year (Right) */}
        <div className="pointer-events-none relative z-20 flex w-full items-baseline justify-between gap-4 editorial-gutter pt-6 min-[810px]:absolute min-[810px]:inset-0 min-[810px]:items-center min-[810px]:pt-0">
          <h3 className="font-normal text-[20px] min-[810px]:text-[24px] min-[1200px]:text-[28px] leading-[1.15] tracking-[-0.02em] text-[#F5F3EF]">
            {project.title}
          </h3>
          <p className="type-micro tabular-nums text-[#F5F3EF]">
            {project.year}
          </p>
        </div>

        {/* Discipline and summary. Desktop: a narrow column under the title
            whose last line sits 32px above the plate's bottom edge, riding the same
            parallax so the two stay level. Phones: below the title. */}
        <motion.div
          className="pointer-events-none absolute left-0 z-20 hidden editorial-gutter min-[810px]:block"
          style={{ top: "calc(50% + var(--plate-w) * 2 / 3)", ...(reducedMotion ? {} : { y: plateY }) }}
        >
          <div
            className="flex translate-y-[calc(-100%-32px)] flex-col gap-2.5"
            style={{ width: "min(300px, calc(50vw - var(--plate-w) / 2 - 20px - 40px))" }}
          >
            <span className="type-micro text-[#F5F3EF]">{project.category}</span>
            <p className="type-small leading-[1.5] text-[#F5F3EF]/70 text-pretty">{project.description}</p>
          </div>
        </motion.div>

        <div className="pointer-events-none relative z-20 flex w-full flex-col gap-1.5 editorial-gutter pb-6 pt-2.5 min-[810px]:hidden">
          <span className="type-micro text-[#F5F3EF]">{project.category}</span>
          <p className="type-small max-w-[42ch] leading-[1.45] text-[#F5F3EF]/70 line-clamp-2">{project.description}</p>
        </div>
      </a>
    </article>
  );
};

export const SelectedWorks: React.FC = () => {
  const { home, projects, archive } = useContent();
  const sw = home.selectedWorks;
  const SELECTED_WORKS: ProjectItem[] = sw.projects
    .map((slug) => projects.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((p) => ({
      id: p.slug,
      slug: `/work/${p.slug}`,
      title: p.title,
      year: p.year,
      category: p.discipline,
      description: p.summary,
      image: p.cover,
      alt: p.coverAlt,
    }));

  return (
    <section
      id="selected-works"
      aria-label="Selected works"
      className="w-full bg-[#F5F3EF]"
    >
      {/* Four Vertically Stacked Full-Width Project Presentations */}
      <div className="flex flex-col w-full">
        {SELECTED_WORKS.map((project, idx) => (
          <ProjectPresentation key={project.id} project={project} index={idx} />
        ))}
      </div>

      {/* Showreel, right before the archive link */}
      {home.showreel.visible ? <Showreel /> : null}

      {/* Works Archive Link Row */}
      <div className="w-full bg-[#F5F3EF] border-b border-[#DEDAD3]">
        <a
          {...linkProps(sw.allHref || "/work")}
          className="group editorial-gutter flex w-full items-center justify-between py-7 min-[810px]:py-9 text-[#2A2926]"
        >
          <div className="flex items-baseline gap-2.5">
            <span className="font-normal text-[20px] min-[810px]:text-[24px] min-[1200px]:text-[28px] leading-[1.15] tracking-[-0.02em] text-[#2A2926]">
              <RollingText>{sw.allLabel}</RollingText>
            </span>
            <span className="type-small tabular-nums text-[#6E6B64]">({projects.length + archive.items.length})</span>
          </div>

          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 items-center justify-center text-[#2A2926] transition-transform duration-300 ease-out group-hover:translate-x-1"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="1.5"
                y="1.5"
                width="17"
                height="17"
                rx="1"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeOpacity="0.45"
              />
              <path
                d="M6.25 10H13.75M13.75 10L10.75 7M13.75 10L10.75 13"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </a>
      </div>
    </section>
  );
};
