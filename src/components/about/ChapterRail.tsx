import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";
import { ABOUT_CHAPTERS } from "../../data/aboutData";
import { useReducedMotion } from "../../hooks/useStudioUtils";
import { scrollToSection } from "../../hooks/useStudioUtils";

/* A small fixed rail (desktop) that names the chapter you're in and fills a
   segment per chapter as you read it. Knowing where you are and how much is
   left is what keeps people reading to the end. Each segment is also a jump
   link. Progress is written straight to the DOM; React only hears about a
   chapter change. */
export const ChapterRail: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(-1);
  const [visible, setVisible] = useState(false);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const spans = useRef<{ top: number; bottom: number }[]>([]);
  const endRef = useRef(Infinity);

  // Cache chapter extents; re-measure whenever the page's size changes.
  useEffect(() => {
    const measure = () => {
      const y = window.scrollY;
      spans.current = ABOUT_CHAPTERS.map((c) => {
        const el = document.getElementById(c.id);
        if (!el) return { top: Infinity, bottom: Infinity };
        const r = el.getBoundingClientRect();
        return { top: r.top + y, bottom: r.bottom + y };
      });
      const end = document.getElementById("contact-cta");
      endRef.current = end ? end.getBoundingClientRect().top + y : Infinity;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, []);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    const mid = y + window.innerHeight / 2;
    let current = -1;
    spans.current.forEach((s, i) => {
      const p = Math.max(0, Math.min(1, (mid - s.top) / (s.bottom - s.top)));
      if (mid >= s.top) current = i;
      const el = fills.current[i];
      if (el) el.style.transform = `scaleX(${p.toFixed(3)})`;
    });
    setActive(current);
    setVisible(current >= 0 && mid < endRef.current);
  });

  const chapter = ABOUT_CHAPTERS[Math.max(0, active)];

  return (
    <nav
      aria-label="Chapter progress"
      className="fixed bottom-5 left-5 z-30 hidden w-[216px] border border-[#F5F3EF]/12 bg-[#1C1B19] px-3.5 pb-3 pt-2.5 text-[#F5F3EF] min-[1024px]:block"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translate3d(0,0,0)" : "translate3d(0,12px,0)",
        visibility: visible ? "visible" : "hidden",
        transition: reducedMotion
          ? "none"
          : `opacity 400ms linear, transform 600ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear ${visible ? "0s" : "400ms"}`,
      }}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="type-micro tabular-nums text-[#8E9A8B]">
          {chapter.number} / {String(ABOUT_CHAPTERS.length).padStart(2, "0")}
        </span>
        <span className="relative block h-[15px] flex-1 overflow-hidden text-right">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={chapter.id}
              className="type-micro absolute right-0 top-0 whitespace-nowrap"
              initial={reducedMotion ? false : { y: "110%" }}
              animate={{ y: "0%" }}
              exit={{ y: "-110%" }}
              transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
            >
              {chapter.label}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>
      <ol className="mt-2 grid grid-cols-6 gap-1.5">
        {ABOUT_CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <a
              href={`#${c.id}`}
              aria-label={`${c.number} ${c.label}`}
              aria-current={i === active ? "step" : undefined}
              tabIndex={visible ? 0 : -1}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(c.id, reducedMotion);
              }}
              className="group block cursor-pointer py-2"
            >
              <span className="relative block h-[2px] overflow-hidden bg-[#F5F3EF]/18 transition-colors group-hover:bg-[#F5F3EF]/40">
                <span
                  ref={(el) => {
                    fills.current[i] = el;
                  }}
                  className="absolute inset-0 origin-left bg-[#F5F3EF]"
                  style={{ transform: "scaleX(0)" }}
                />
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
};
