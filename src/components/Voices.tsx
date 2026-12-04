import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/ui/magnetic";
import { useContent } from "../cms/content";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { EASE_EDITORIAL, Reveal } from "../motion/primitives";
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
  const barRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const t = TESTIMONIALS[index];

  const go = useCallback((dir: 1 | -1) => {
    setIndex((i) => (i + dir + TESTIMONIALS.length) % TESTIMONIALS.length);
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(node);
    return () => io.disconnect();
  }, []);

  // Timer bar is driven by rAF writing to the DOM; React only hears about the advance.
  useEffect(() => {
    if (reducedMotion || paused || !inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / INTERVAL);
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      if (p >= 1) go(1);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [index, paused, inView, reducedMotion, go]);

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
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      className="section-py editorial-gutter w-full bg-[#1C1B19] text-[#F5F3EF] outline-none"
    >
      <div className="grid grid-cols-1 gap-10 min-[810px]:grid-cols-12 min-[810px]:gap-3">
        <Reveal className="min-[810px]:col-span-4 flex flex-col justify-between gap-10">
          <div className="flex flex-col gap-3">
            <p className="type-micro text-[#F5F3EF]/60">{paren(vh.label)}</p>
            <p className="type-micro tabular-nums text-[#F5F3EF]/60">
              {String(index + 1).padStart(2, "0")} / {String(TESTIMONIALS.length).padStart(2, "0")}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Magnetic>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={vh.prevLabel}
                data-cursor-label={ui.cursor.prev}
                className="grid h-12 w-12 cursor-pointer place-items-center border border-[#F5F3EF]/25 text-[#F5F3EF] transition-colors duration-300 hover:border-[#F5F3EF] hover:bg-[#F5F3EF] hover:text-[#1C1B19]"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.4} />
              </button>
            </Magnetic>
            <Magnetic>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={vh.nextLabel}
                data-cursor-label={ui.cursor.next}
                className="grid h-12 w-12 cursor-pointer place-items-center border border-[#F5F3EF]/25 text-[#F5F3EF] transition-colors duration-300 hover:border-[#F5F3EF] hover:bg-[#F5F3EF] hover:text-[#1C1B19]"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.4} />
              </button>
            </Magnetic>
          </div>
        </Reveal>

        <div className="min-[810px]:col-span-8 flex min-h-[340px] flex-col justify-between gap-10 min-[810px]:min-h-[420px]">
          <AnimatePresence mode="wait">
            <motion.figure key={index} className="flex flex-col gap-10" exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
              <blockquote className="text-[clamp(26px,3.3vw,48px)] leading-[1.12] tracking-[-0.03em] text-[#F5F3EF]">
                <span aria-hidden="true" className="text-[#8E9A8B]">“</span>
                {t.quote.split(" ").map((word, i, all) => (
                  <React.Fragment key={`${word}-${i}`}>
                    <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                      <motion.span
                        className="inline-block"
                        initial={reducedMotion ? false : { y: "110%", opacity: 0 }}
                        animate={{ y: "0%", opacity: 1 }}
                        transition={{ duration: 0.7, delay: i * 0.018, ease: EASE_EDITORIAL }}
                      >
                        {word}
                      </motion.span>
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
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.35, ease: EASE_EDITORIAL }}
              >
                <span className="type-small text-[#F5F3EF]">{t.name}</span>
                <span className="type-micro text-[#F5F3EF]/50">
                  {t.role}, {t.company}
                </span>
              </motion.figcaption>
            </motion.figure>
          </AnimatePresence>

          <div className="h-px w-full overflow-hidden bg-[#F5F3EF]/15">
            <div ref={barRef} className="h-full w-full origin-left bg-[#F5F3EF]" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </div>
    </section>
  );
};
