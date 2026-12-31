import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useContent } from "../cms/content";
import type { Docs } from "../cms/seed";
import { CmsLink } from "./CmsLink";

type ServiceItem = Docs["services"]["items"][number];
const useServices = () => useContent().services.items;
import { srcSetFor } from "../cms/images";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useStopLock } from "../hooks/useStopLock";
import { middleOf } from "./page/kit";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { EASE_EDITORIAL, ParallaxMedia, Reveal, ScrubLayer, useReveal } from "../motion/primitives";
import { linkProps } from "../router";
import { RollingText } from "./RollingText";
import { paren } from "../cms/text";

/* Services — the studio's four disciplines as a scroll-synced showcase.
   Wide screens: the image stage pins on the left while the disciplines scroll
   past on the right; whichever discipline crosses the centre line takes the
   stage, wiping its image up over the last one. The stage leans toward the
   pointer. Phones: each discipline becomes its own card with a parallax image. */
export const Services: React.FC = () => {
  const wide = useMediaQuery("(min-width: 1024px)");

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="section-pb w-full bg-[#F5F3EF]"
    >
      <ServicesHeader />
      {wide ? <PinnedShowcase /> : <StackedCards />}
    </section>
  );
};

const ServicesHeader: React.FC = () => {
  const sh = useContent().home.services;
  return (
    <div className="editorial-gutter grid grid-cols-1 gap-8 pb-14 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[1024px]:pb-20">
      <Reveal className="min-[810px]:col-span-4 flex flex-col gap-3">
        <h2 id="services-heading" className="type-micro text-[#52694F]">
          {paren(sh.label)}
        </h2>

      </Reveal>
      <div className="min-[810px]:col-span-8 flex flex-col items-start gap-7">
        <Reveal delay={0.06}>
          <p className="type-lead max-w-[46ch] text-[#2A2926]">
            {sh.title}{" "}
            <span className="text-[#6E6B64]">
              {sh.muted}
            </span>
          </p>
        </Reveal>
        <Reveal delay={0.12}>
          <CmsLink href={sh.link.href} className="type-small inline-flex min-h-[44px] items-center text-[#2A2926]">
            <RollingText>{sh.link.label}</RollingText>
          </CmsLink>
        </Reveal>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------------------
   Wide: pinned stage + scrolling discipline list
   ------------------------------------------------------------------------- */

const PinnedShowcase: React.FC = () => {
  const SERVICES = useServices();
  const reducedMotion = useReducedMotion();
  const fine = useMediaQuery("(pointer: fine)");
  const [active, setActive] = useState(0);
  const blockRefs = useRef<(HTMLElement | null)[]>([]);

  /* One discipline per scroll gesture, so the stage never skips ahead. */
  const stops = useCallback(() => blockRefs.current.filter(Boolean).map((el) => middleOf(el as HTMLElement)), []);
  useStopLock(stops, fine && !reducedMotion && SERVICES.length > 1);

  // The discipline crossing the middle band of the viewport is the active one.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.index);
            setActive((prev) => (prev === idx ? prev : idx));
          }
        });
      },
      { rootMargin: "-48% 0px -48% 0px", threshold: 0 }
    );
    blockRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="editorial-gutter grid grid-cols-12 gap-3 min-[1200px]:gap-6">
      <div className="col-span-5">
        <div className="sticky top-[12svh] h-[76svh]">
          <ServiceStage active={active} />
        </div>
      </div>

      <div className="col-span-7 border-t border-[#DEDAD3]">
        {SERVICES.map((service, i) => (
          <ServiceBlock
            key={service.number}
            ref={(el) => {
              blockRefs.current[i] = el;
            }}
            index={i}
            service={service}
            active={i === active}
          />
        ))}
      </div>
    </div>
  );
};

const ServiceStage: React.FC<{ active: number }> = ({ active }) => {
  const reducedMotion = useReducedMotion();
  const SERVICES = useServices();
  const stageLabel = useContent().home.services.stageLabel;
  const service = SERVICES[Math.min(active, SERVICES.length - 1)];

  // Pointer tilt: the stage leans a couple of degrees toward the cursor.
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 160, damping: 20, mass: 0.5 });
  const sry = useSpring(ry, { stiffness: 160, damping: 20, mass: 0.5 });
  // The glare is a fixed gradient on an oversized layer that slides with the
  // tilt. Rebuilding the gradient string per frame repainted the whole stage.
  const glareX = useTransform(sry, [-4, 4], ["-15%", "15%"]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 7);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 7);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <div className="flex h-full flex-col gap-4" style={{ perspective: 1400 }}>
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={reset}
        data-cursor-label={`${service.title}`}
        className="relative flex-1 overflow-hidden bg-[#1C1B19]"
        style={reducedMotion ? undefined : { rotateX: srx, rotateY: sry, transformStyle: "preserve-3d" }}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={service.number}
            className="absolute inset-0"
            initial={reducedMotion ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0%)" }}
            animate={reducedMotion ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
            style={{ zIndex: 2 }}
          >
            <motion.img
              src={service.previewImage}
              srcSet={srcSetFor(service.previewImage)}
              sizes="86vw" /* a tall frame cut from a 16:9 photo */
              alt={service.previewAlt}
              decoding="async"
              draggable={false}
              className="h-full w-full select-none object-cover"
              initial={reducedMotion ? false : { scale: 1.18 }}
              animate={{ scale: 1.02 }}
              transition={{ duration: 1.4, ease: EASE_EDITORIAL }}
            />
          </motion.div>
        </AnimatePresence>

        {/* Pointer glare */}
        {!reducedMotion ? (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[-50%] z-[3] w-[200%]"
            style={{
              x: glareX,
              background: "radial-gradient(30% 50% at 50% 30%, rgba(245,243,239,.16), transparent 70%)",
            }}
          />
        ) : null}

        {/* Vignette for legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3]"
          style={{ background: "linear-gradient(to top, rgba(13,13,12,.55) 0%, rgba(13,13,12,0) 45%)" }}
        />

        {/* Stage chrome */}
        <div className="absolute inset-x-0 top-0 z-[4] flex items-center justify-between px-5 pt-5">
          <span className="type-micro text-[#F5F3EF]/80">{stageLabel}</span>
          <span className="type-micro tabular-nums text-[#F5F3EF]/80">
            {service.number} / {String(SERVICES.length).padStart(2, "0")}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-[4] flex items-end justify-between gap-4 px-5 pb-5">
          {/* An odometer: the old number rolls up as the new one rolls in. */}
          <div className="relative overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={service.number}
                className="block text-[clamp(84px,9vw,148px)] font-light leading-[0.8] tracking-[-0.06em] tabular-nums text-[#F5F3EF]"
                initial={reducedMotion ? false : { y: "100%" }}
                animate={{ y: "0%" }}
                exit={reducedMotion ? { opacity: 0, transition: { duration: 0 } } : { y: "-100%" }}
                transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
              >
                {service.number}
              </motion.span>
            </AnimatePresence>
          </div>
          <div className="flex flex-col items-end gap-1 pb-2 text-right">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={service.number}
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reducedMotion ? 0 : -8, transition: { duration: reducedMotion ? 0 : 0.18, ease: "easeIn" } }}
                transition={{ duration: 0.42, ease: EASE_EDITORIAL }}
                className="flex flex-col items-end gap-1"
              >
                <span className="text-[34px] font-light leading-none tracking-[-0.04em] text-[#F5F3EF]">
                  {service.outcome.value}
                </span>
                <span className="type-micro max-w-[22ch] text-[#F5F3EF]/70">{service.outcome.label}</span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Discipline ticks */}
      <div className="grid grid-cols-4 gap-2">
        {SERVICES.map((s, i) => (
          <div key={s.number} className="flex flex-col gap-2">
            <div className="relative h-[2px] w-full overflow-hidden bg-[#DEDAD3]">
              <motion.div
                className="absolute inset-0 origin-left bg-[#8E9A8B]"
                initial={false}
                animate={{ scaleX: i <= active ? 1 : 0 }}
                transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
              />
            </div>
            <span
              className="type-micro truncate transition-colors duration-500"
              style={{ color: i === active ? "#2A2926" : "#6E6B64" }}
            >
              {s.title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const ServiceBlock = React.forwardRef<
  HTMLElement,
  { service: ServiceItem; index: number; active: boolean }
>(({ service, index, active }, ref) => {
  const reducedMotion = useReducedMotion();
  const moreLabel = useContent().home.services.moreLabel;
  const words = service.title.split(" ");
  const titleRef = useReveal<HTMLHeadingElement>(!reducedMotion);

  return (
    <article
      ref={ref}
      data-index={index}
      aria-labelledby={`service-title-${service.number}`}
      className="relative flex min-h-[78svh] flex-col justify-center border-b border-[#DEDAD3] py-16 pl-6 min-[1200px]:pl-12"
    >
      <motion.div
        className="relative flex flex-col gap-8"
        initial={false}
        animate={{ opacity: active || reducedMotion ? 1 : 0.32 }}
        transition={{ duration: 0.6, ease: "linear" }}
      >
        {/* Active marker on the left rule, level with the number and title */}
        <motion.span
          aria-hidden="true"
          className="absolute -left-6 top-0 w-[2px] bg-[#8E9A8B] min-[1200px]:-left-12"
          initial={false}
          animate={{ height: active ? 72 : 0 }}
          transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
        />
        <span className="type-small font-light tabular-nums text-[#716D66]">{paren(service.number)}</span>

        {/* The heading (never clipped) watches the viewport and drives the
            words; a word sitting below its own overflow mask would never count
            as visible to IntersectionObserver, so it can't trigger itself. */}
        <h3
          ref={titleRef}
          id={`service-title-${service.number}`}
          className={`${reducedMotion ? "" : "wm-words"} text-[clamp(44px,5.4vw,92px)] leading-[0.92] tracking-[-0.045em] text-[#2A2926]`}
        >
          {words.map((w, i) => (
            <React.Fragment key={`${w}-${i}`}>
              <span className="wm-mask align-bottom">
                <span className="wm-word" style={{ "--i": i } as React.CSSProperties}>
                  {w}
                </span>
              </span>
              {/* A real space, so screen readers and copy-paste get separate words. */}
              {i < words.length - 1 ? " " : null}
            </React.Fragment>
          ))}
        </h3>

        <p className="type-body max-w-[46ch] text-[#6E6B64]">{service.description}</p>

        <a
          {...linkProps("/services", `service-${service.number}`)}
          className="type-small -my-2 inline-flex min-h-[44px] w-fit items-center text-[#2A2926]"
        >
          <RollingText>{moreLabel}</RollingText>
        </a>
      </motion.div>
    </article>
  );
});
ServiceBlock.displayName = "ServiceBlock";

/* ---------------------------------------------------------------------------
   Narrow: stacked cards
   ------------------------------------------------------------------------- */

const StackedCards: React.FC = () => {
  const SERVICES = useServices();
  const moreLabel = useContent().home.services.moreLabel;
  const listRef = useRef<HTMLDivElement | null>(null);

  return (
    <div ref={listRef} className="editorial-gutter relative flex flex-col gap-16">
      <div aria-hidden="true" className="absolute right-0 top-0 h-full w-px bg-[#DEDAD3]">
        <ScrubLayer
          target={listRef}
          offset={["start 0.8", "end 0.5"]}
          spring={{ stiffness: 200, damping: 36 }}
          scaleY={[0, 1]}
          className="h-full w-full origin-top bg-[#8E9A8B]"
        />
      </div>

      {SERVICES.map((service) => (
        <article key={service.number} className="flex flex-col gap-5">
          <ParallaxMedia distance={50} className="aspect-[16/11] w-full bg-[#1C1B19]">
            <img
              src={service.previewImage}
              alt={service.previewAlt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </ParallaxMedia>
          <Reveal>
            <span className="type-small font-light tabular-nums text-[#716D66]">{paren(service.number)}</span>
          </Reveal>
          <Reveal delay={0.05}>
            <h3 className="text-[40px] leading-[0.95] tracking-[-0.04em] text-[#2A2926]">{service.title}</h3>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="type-body text-[#6E6B64]">{service.description}</p>
          </Reveal>
          <a
            {...linkProps("/services", `service-${service.number}`)}
            className="type-small -my-2 inline-flex min-h-[44px] w-fit items-center text-[#2A2926]"
          >
            <RollingText>{moreLabel}</RollingText>
          </a>
        </article>
      ))}
    </div>
  );
};
