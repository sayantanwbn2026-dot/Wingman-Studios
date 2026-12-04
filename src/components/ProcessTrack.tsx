import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import React, { useLayoutEffect, useRef, useState } from "react";
import { useContent } from "../cms/content";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { Reveal } from "../motion/primitives";
import { paren } from "../cms/text";

/* Process: on wide screens the chapter pins and the page's vertical scroll is
   turned into a sideways walk through the four stages — one pixel down moves the
   track one pixel left, so it never feels faster or slower than the wheel.
   On phones a sideways pin fights the thumb, so it becomes a vertical timeline
   whose spine fills as you read. */
export const ProcessTrack: React.FC = () => {
  const wide = useMediaQuery("(min-width: 810px)");
  const reducedMotion = useReducedMotion();
  return wide && !reducedMotion ? <HorizontalTrack /> : <VerticalTimeline />;
};

const HorizontalTrack: React.FC = () => {
  const { home, process } = useContent();
  const ph = home.process;
  const PROCESS_STEPS = process.items;
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [distance, setDistance] = useState(0);
  const [active, setActive] = useState(-1);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => setDistance(Math.max(0, track.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 200, damping: 36, mass: 0.35 });
  const x = useTransform(smooth, [0, 1], [0, -distance]);
  const fill = useTransform(smooth, [0.08, 0.96], [0, 1]);

  // Which stage is in focus: only re-render when it actually changes.
  useMotionValueEvent(smooth, "change", (v) => {
    const n = PROCESS_STEPS.length;
    const idx = v < 0.12 ? -1 : Math.min(n - 1, Math.floor(((v - 0.12) / 0.84) * n));
    setActive((prev) => (prev === idx ? prev : idx));
  });

  return (
    <section
      id="process"
      ref={sectionRef}
      aria-labelledby="process-heading"
      className="relative w-full bg-[#1C1B19] text-[#F5F3EF]"
      style={{ height: `calc(100svh + ${distance}px)` }}
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col overflow-hidden">
        <motion.div ref={trackRef} className="parallax-layer flex h-full w-max items-stretch" style={{ x }}>
          {/* Intro panel */}
          <div className="flex w-[42vw] min-w-[420px] shrink-0 flex-col justify-between editorial-gutter pb-28 pt-28">
            <p className="type-micro text-[#F5F3EF]/60">{paren(ph.label)}</p>
            <div className="flex flex-col gap-6">
              <h2 id="process-heading" className="type-lead max-w-[16ch] text-[#F5F3EF]">
                {ph.title}{" "}
                <span className="text-[#F5F3EF]/60">{ph.muted}</span>
              </h2>
              <p className="type-micro text-[#F5F3EF]/60">{ph.hint}</p>
            </div>
          </div>

          {PROCESS_STEPS.map((step, i) => {
            const isActive = i === active;
            const isPast = i < active;
            return (
              <article
                key={step.number}
                className="relative flex w-[44vw] min-w-[440px] max-w-[640px] shrink-0 flex-col justify-between border-l border-[#F5F3EF]/12 px-10 pb-28 pt-28 min-[1200px]:px-14"
              >
                {/* Active wash */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#8E9A8B]/[0.07] to-transparent transition-opacity duration-700"
                  style={{ opacity: isActive ? 1 : 0 }}
                />

                <div className="relative flex items-baseline justify-between">
                  <span className="type-micro tabular-nums text-[#F5F3EF]/50">{step.duration}</span>
                  <span
                    className="type-micro transition-colors duration-500"
                    style={{ color: isActive ? "#8E9A8B" : isPast ? "rgba(245,243,239,.45)" : "rgba(245,243,239,.25)" }}
                  >
                    {isPast ? "Done" : isActive ? "In focus" : "Next"}
                  </span>
                </div>

                <div className="relative flex flex-col gap-6">
                  <span
                    aria-hidden="true"
                    className="block text-[clamp(96px,11vw,180px)] font-light leading-[0.8] tracking-[-0.06em] tabular-nums transition-[color,-webkit-text-stroke-color] duration-700"
                    style={{
                      color: isActive ? "#F5F3EF" : "transparent",
                      WebkitTextStroke: `1px ${isActive ? "#F5F3EF" : "rgba(245,243,239,.28)"}`,
                    }}
                  >
                    {step.number}
                  </span>
                  <h3 className="text-[28px] leading-[1.1] tracking-[-0.025em] text-[#F5F3EF] min-[1200px]:text-[34px]">
                    {step.title}
                  </h3>
                  <p className="type-small max-w-[44ch] text-[#F5F3EF]/65">{step.description}</p>
                  <ul className="flex flex-wrap gap-2 pt-1">
                    {step.deliverables.map((d, k) => (
                      <li
                        key={d}
                        className="type-micro border border-[#F5F3EF]/18 px-2.5 py-1.5 text-[#F5F3EF]/75 transition-[transform,opacity,border-color] duration-500"
                        style={{
                          transitionDelay: `${k * 70}ms`,
                          opacity: isActive || isPast ? 1 : 0.4,
                          transform: isActive ? "translateY(0)" : "translateY(4px)",
                          borderColor: isActive ? "rgba(142,154,139,.6)" : undefined,
                        }}
                      >
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}

          {/* Breathing room so the last stage can reach the centre */}
          <div className="w-[18vw] shrink-0" aria-hidden="true" />
        </motion.div>

        {/* Rail */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 editorial-gutter pb-8">
          <div className="relative h-px w-full bg-[#F5F3EF]/15">
            <motion.div className="absolute inset-y-0 left-0 w-full origin-left bg-[#F5F3EF]" style={{ scaleX: fill }} />
          </div>
          <div className="mt-3 grid grid-cols-4">
            {PROCESS_STEPS.map((step, i) => (
              <span
                key={step.number}
                className="type-micro transition-colors duration-500"
                style={{ color: i <= active ? "#F5F3EF" : "rgba(245,243,239,.35)" }}
              >
                {step.number} {step.title}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const VerticalTimeline: React.FC = () => {
  const { home, process } = useContent();
  const ph = home.process;
  const PROCESS_STEPS = process.items;
  const listRef = useRef<HTMLOListElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 0.75", "end 0.6"],
  });
  const spine = useSpring(scrollYProgress, { stiffness: 200, damping: 36 });

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="section-py editorial-gutter w-full bg-[#1C1B19] text-[#F5F3EF]"
    >
      <Reveal className="mb-12 flex flex-col gap-4">
        <p className="type-micro text-[#F5F3EF]/60">{paren(ph.label)}</p>
        <h2 id="process-heading" className="type-lead max-w-[18ch]">
          {ph.title}{" "}
          <span className="text-[#F5F3EF]/60">{ph.muted}</span>
        </h2>
      </Reveal>

      <ol ref={listRef} className="relative flex flex-col gap-12 pl-8">
        <span aria-hidden="true" className="absolute bottom-0 left-[3px] top-0 w-px bg-[#F5F3EF]/15" />
        <motion.span
          aria-hidden="true"
          className="absolute bottom-0 left-[3px] top-0 w-px origin-top bg-[#F5F3EF]"
          style={{ scaleY: spine }}
        />
        {PROCESS_STEPS.map((step) => (
          <Reveal as="li" key={step.number} className="relative flex flex-col gap-3">
            <span aria-hidden="true" className="absolute -left-8 top-1.5 h-[7px] w-[7px] bg-[#F5F3EF]" />
            <div className="flex items-baseline justify-between">
              <span className="text-[44px] font-light leading-none tracking-[-0.05em] tabular-nums">{step.number}</span>
              <span className="type-micro text-[#F5F3EF]/50">{step.duration}</span>
            </div>
            <h3 className="text-[24px] leading-[1.15] tracking-[-0.02em]">{step.title}</h3>
            <p className="type-small text-[#F5F3EF]/65">{step.description}</p>
            <ul className="flex flex-wrap gap-2 pt-1">
              {step.deliverables.map((d) => (
                <li key={d} className="type-micro border border-[#F5F3EF]/18 px-2.5 py-1.5 text-[#F5F3EF]/75">
                  {d}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </ol>
    </section>
  );
};
