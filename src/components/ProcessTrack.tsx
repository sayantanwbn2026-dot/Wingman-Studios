import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useContent } from "../cms/content";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { Reveal } from "../motion/primitives";
import { paren } from "../cms/text";

/* Process: on wide screens the chapter pins and locks — each scroll gesture
   walks one stage sideways, so nobody flicks past it (see useStepLock).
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

  // Which stage is in focus: the stop nearest the track's position (the
  // intro panel is stop 0). Only re-render when it actually changes.
  const stopsRef = useRef<number[]>([0]);
  useMotionValueEvent(smooth, "change", (v) => {
    const xNow = v * distance;
    const stops = stopsRef.current;
    let k = 0;
    for (let i = 1; i < stops.length; i++) if (Math.abs(stops[i] - xNow) < Math.abs(stops[k] - xNow)) k = i;
    const idx = k - 1;
    setActive((prev) => (prev === idx ? prev : idx));
  });

  useStepLock(sectionRef, trackRef, distance, stopsRef);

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
                  <span className="type-micro tabular-nums text-[#F5F3EF]/60">{step.duration}</span>
                  <span
                    className="type-micro transition-colors duration-500"
                    style={{ color: isActive ? "#8E9A8B" : isPast ? "rgba(245,243,239,.72)" : "rgba(245,243,239,.6)" }}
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

/* The lock. While the process is on screen, the page stops scrolling and
   each scroll gesture (a wheel flick, a trackpad swipe with all its
   momentum, a key press, a swipe on a tablet) moves exactly one stage. Past
   the last stage the page carries on; scrolling back up walks it in reverse.
   Anything else that moves the page (a menu link, the scrollbar) lets go. */
/* The lock's feel: each stage glides in STEP_MS; a flick made after
   CHAIN_AT of a step has passed starts the next one straight away; a wheel
   pause of GAP_MS ends a gesture. */
const STEP_MS = 560;
const CHAIN_AT = 0.45;
const GAP_MS = 110;

function useStepLock(
  sectionRef: React.RefObject<HTMLElement | null>,
  trackRef: React.RefObject<HTMLDivElement | null>,
  distance: number,
  stopsRef: React.MutableRefObject<number[]>
) {
  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const lenis = window.__lenis;
    if (!section || !track || !lenis || distance <= 0) return;

    // Where each stage sits: the intro at the start, then each stage centred.
    const measureStops = () => {
      const kids = Array.from(track.children).filter((c) => c instanceof HTMLElement && c.tagName === "ARTICLE") as HTMLElement[];
      const vw = window.innerWidth;
      stopsRef.current = [0, ...kids.map((a) => Math.max(0, Math.min(distance, a.offsetLeft + a.offsetWidth / 2 - vw / 2)))];
    };
    measureStops();

    const top = () => section.getBoundingClientRect().top + window.scrollY;
    let locked = false;
    let stop = 0;
    let stepAt = -1e9; // when the current step began
    let pending: 0 | 1 | -1 = 0; // a gesture made during the first half of a step
    let flushT = 0;
    let used = false; // this wheel gesture has already moved a stage
    let lastWheel = 0;
    let level = 0; // how hard the wheel is currently pushing (momentum included)
    let lastY = window.scrollY;
    let releasing = false;

    const busy = () => performance.now() - stepAt < STEP_MS;
    const goTo = (k: number) => {
      stop = k;
      stepAt = performance.now();
      lenis.scrollTo(top() + stopsRef.current[k], {
        duration: STEP_MS / 1000,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
        force: true,
        lock: true,
      });
      // A gesture that arrives early in this step runs once it's halfway.
      window.clearTimeout(flushT);
      flushT = window.setTimeout(() => {
        const d = pending;
        pending = 0;
        if (d && locked) step(d);
      }, STEP_MS * CHAIN_AT + 10);
    };
    const lock = (from: "above" | "below") => {
      measureStops();
      locked = true;
      pending = 0;
      used = true; // the gesture that brought the page here is spent
      lenis.stop();
      goTo(from === "above" ? 0 : stopsRef.current.length - 1);
    };
    const release = (dir: 1 | -1) => {
      locked = false;
      releasing = true;
      pending = 0;
      lenis.start();
      const y = dir > 0 ? top() + distance + 2 : top() - 2;
      lenis.scrollTo(y, {
        duration: 0.5,
        force: true,
        onComplete: () => {
          releasing = false;
        },
      });
      window.setTimeout(() => {
        releasing = false;
      }, 800);
    };
    function step(dir: 1 | -1) {
      // Too early in the current step: hold it, so two quick flicks still
      // make two stages without the second one cutting the first short.
      if (performance.now() - stepAt < STEP_MS * CHAIN_AT) {
        pending = dir;
        return;
      }
      const next = stop + dir;
      if (next < 0 || next >= stopsRef.current.length) release(dir);
      else goTo(next);
    }

    // Entering the pinned stretch locks it; leaving it any other way lets go.
    const onScroll = () => {
      const y = window.scrollY;
      const t = top();
      const inside = y > t - 1 && y < t + distance - 1;
      if (!locked && !releasing && inside) lock(lastY <= t ? "above" : lastY >= t + distance - 1 ? "below" : "above");
      else if (locked && !busy() && (y < t - 40 || y > t + distance + 40)) {
        locked = false;
        lenis.start();
      }
      lastY = y;
    };

    // One stage per gesture. A gesture starts after a pause in the wheel, or
    // when the wheel surges well above the dying momentum of the last one —
    // so a fresh flick counts at once instead of waiting for the trackpad to
    // finish coasting, while one long swipe still moves only one stage.
    const onWheel = (e: WheelEvent) => {
      // Tracked even while unlocked, so the flick that carries the page in
      // is recognised as the same gesture (and spent on arriving).
      const now = performance.now();
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const a = Math.abs(d);
      const gap = now - lastWheel;
      lastWheel = now;
      const prev = gap > GAP_MS ? 0 : level;
      level = Math.max(a, prev * 0.9);
      if (gap > GAP_MS || (a >= 14 && a > prev * 1.8 && now - stepAt > 220)) used = false;
      if (!locked) return;
      e.preventDefault();
      if (used || a < 4) return;
      used = true;
      step(d > 0 ? 1 : -1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (!locked) return;
      const fwd = ["ArrowDown", "ArrowRight", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey);
      const back = ["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
      if (!fwd && !back) return;
      e.preventDefault();
      step(fwd ? 1 : -1);
    };
    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (locked) e.preventDefault();
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!locked) return;
      const dy = touchY - (e.changedTouches[0]?.clientY ?? touchY);
      if (Math.abs(dy) > 36) step(dy > 0 ? 1 : -1);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("resize", measureStops);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel, { capture: true } as EventListenerOptions);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("resize", measureStops);
      window.clearTimeout(flushT);
      if (locked) lenis.start();
    };
  }, [sectionRef, trackRef, distance, stopsRef]);
}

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
