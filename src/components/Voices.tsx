import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/ui/magnetic";
import { useContent } from "../cms/content";
import { useSwipe } from "../hooks/useSwipe";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { EASE_EDITORIAL, Reveal } from "../motion/primitives";
import { useTimerBar } from "../motion/useTimerBar";
import { paren } from "../cms/text";

const INTERVAL = 7000;

/* Voices: one client quote at a time. Words rise into place on each change, a
   hairline times the next one, and the cycle holds while the pointer is over it
   or the section is off screen. Arrow keys work once it has focus. */
export const Voices: React.FC = () => (useContent().testimonials.items.length ? <VoicesInner /> : null);

const VoicesInner: React.FC = () => {
  const { home, testimonials, ui } = useContent();
  const vh = home.voices;
  const TESTIMONIALS = testimonials.items;
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  // The first quote waits to be seen before its words rise.
  const [seen, setSeen] = useState(false);
  const barRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const t = TESTIMONIALS[index];

  const go = useCallback((dir: 1 | -1) => {
    setIndex((i) => (i + dir + TESTIMONIALS.length) % TESTIMONIALS.length);
  }, [TESTIMONIALS.length]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { threshold: 0.35 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  // The hairline times the next quote. It waits, where it is, while the
  // pointer is over the section or the section is off screen.
  const next = useCallback(() => go(1), [go]);
  useTimerBar(barRef, INTERVAL, !reducedMotion && !paused && inView && TESTIMONIALS.length > 1, index, next);

  // On touch screens a sideways swipe over the quote turns to the next one.
  const swipe = useSwipe(go);

  const arrow =
    "grid h-12 w-12 cursor-pointer place-items-center border border-[#F5F3EF]/25 text-[#F5F3EF] transition-colors duration-300 hover:border-[#F5F3EF] hover:bg-[#F5F3EF] hover:text-[#1C1B19]";
  const controls = (
    <>
      <Magnetic>
        <button type="button" onClick={() => go(-1)} aria-label={vh.prevLabel} data-cursor-label={ui.cursor.prev} className={arrow}>
          <ArrowLeft className="h-4 w-4" strokeWidth={1.4} />
        </button>
      </Magnetic>
      <Magnetic>
        <button type="button" onClick={() => go(1)} aria-label={vh.nextLabel} data-cursor-label={ui.cursor.next} className={arrow}>
          <ArrowRight className="h-4 w-4" strokeWidth={1.4} />
        </button>
      </Magnetic>
    </>
  );

  return (
    <section
      id="voices"
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label={vh.label}
      // Arrow keys work from the quote controls inside; the section itself
      // isn't a tab stop (it had no visible focus).
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      className="section-py editorial-gutter w-full bg-[#1C1B19] text-[#F5F3EF] outline-none"
    >
      <div className="grid grid-cols-1 gap-10 min-[810px]:grid-cols-12 min-[810px]:gap-3">
        <Reveal className="min-[810px]:col-span-4 flex flex-col justify-between gap-10">
          <div className="flex flex-col gap-3">
            <p className="type-micro text-[#8E9A8B]">{paren(vh.label)}</p>
            <p className="type-micro tabular-nums text-[#F5F3EF]/60">
              {String(index + 1).padStart(2, "0")} / {String(TESTIMONIALS.length).padStart(2, "0")}
            </p>
          </div>

          <div className="hidden items-center gap-3 min-[810px]:flex">{controls}</div>
        </Reveal>

        <div
          {...swipe}
          className="min-[810px]:col-span-8 flex min-h-[380px] flex-col justify-between gap-10 min-[810px]:min-h-[420px]">
          <AnimatePresence mode="wait">
            <motion.figure key={index} className="flex flex-col gap-10" exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
              <blockquote
                data-in={seen || reducedMotion ? "" : undefined}
                style={{ "--rt": "0.7s", "--rs": "18ms" } as React.CSSProperties}
                className="wm-words text-[clamp(26px,3.3vw,48px)] leading-[1.12] tracking-[-0.03em] text-[#F5F3EF]">
                <span aria-hidden="true" className="text-[#8E9A8B]">“</span>
                {t.quote.split(" ").map((word, i, all) => (
                  <React.Fragment key={`${word}-${i}`}>
                    <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                      <span className="wm-word" style={{ "--i": i } as React.CSSProperties}>
                        {word}
                      </span>
                    </span>
                    {/* Real spaces keep the quote readable to screen readers and copy-paste. */}
                    {i < all.length - 1 ? " " : null}
                  </React.Fragment>
                ))}
                <span aria-hidden="true" className="text-[#8E9A8B]">”</span>
              </blockquote>
              <motion.figcaption
                className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={seen || reducedMotion ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.6, delay: 0.35, ease: EASE_EDITORIAL }}
              >
                <span className="type-small text-[#F5F3EF]">{t.name}</span>
                <span className="type-micro text-[#F5F3EF]/50">
                  {t.role}, {t.company}
                </span>
              </motion.figcaption>
            </motion.figure>
          </AnimatePresence>

          {/* Phones: the arrows sit under the quote, by the thumb. */}
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-3 min-[810px]:hidden">{controls}</div>
            <div className="h-px flex-1 overflow-hidden bg-[#F5F3EF]/15">
              <div ref={barRef} className="h-full w-full origin-left bg-[#8E9A8B]" style={{ transform: "scaleX(0)" }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
