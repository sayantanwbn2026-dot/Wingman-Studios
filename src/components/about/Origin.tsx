import { AnimatePresence, motion } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";
import { MILESTONES } from "../../data/aboutData";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useReducedMotion } from "../../hooks/useStudioUtils";
import { EASE_EDITORIAL, Reveal } from "../../motion/primitives";
import { Plate } from "./Plate";

/* Origin: a logbook. On wide screens the year is pinned on the left and rolls
   like an odometer — only the digits that change turn over — as each entry
   crosses the middle of the screen. Entries not in focus sit back in grey so
   the eye always knows where it is. */
export const Origin: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const wide = useMediaQuery("(min-width: 1024px)");
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: "-48% 0px -48% 0px" }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [wide]);

  const m = MILESTONES[active];

  return (
    <section
      id="origin"
      aria-labelledby="origin-heading"
      className="section-py w-full bg-[#1C1B19] text-[#F5F3EF]"
    >
      <div className="editorial-gutter grid grid-cols-1 gap-10 pb-14 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[1024px]:pb-6">
        <Reveal className="flex flex-col gap-3 min-[810px]:col-span-4">
          <p className="type-micro text-[#F5F3EF]/60">(01) Origin</p>
        </Reveal>
        <Reveal delay={0.06} className="min-[810px]:col-span-8">
          <h2 id="origin-heading" className="type-lead max-w-[46ch]">
            Fourteen years in the making.{" "}
            <span className="text-[#F5F3EF]/50">We spent the first seven on both sides of the table, learning what goes wrong between them.</span>
          </h2>
        </Reveal>
      </div>

      <div className="editorial-gutter grid grid-cols-1 gap-3 min-[1024px]:grid-cols-12">
        {wide ? (
          <div className="col-span-5">
            <div className="sticky top-[13svh] flex h-[74svh] flex-col">
              <Odometer value={m.year} />
              {/* Photo stack: each year's plate wipes up over the last, and
                  wipes back down when you scroll back — the stack is the story. */}
              <div className="relative my-7 min-h-0 flex-1 overflow-hidden bg-[#2A2926]" aria-hidden="true">
                {MILESTONES.map((x, i) => (
                  <motion.div
                    key={x.year}
                    className="absolute inset-0"
                    initial={false}
                    animate={{ clipPath: i <= active ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)" }}
                    transition={{ duration: reducedMotion ? 0 : 0.9, ease: [0.76, 0, 0.24, 1] }}
                  >
                    <Plate
                      src={x.image}
                      alt=""
                      tone="dark"
                      sizes="40vw"
                      className="h-full w-full"
                      imgClassName={`transition-transform duration-[1.4s] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        i === active || reducedMotion ? "scale-100" : "scale-[1.12]"
                      }`}
                    />
                  </motion.div>
                ))}
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0D0D0C]/50 to-transparent" />
                <span className="type-micro absolute bottom-3 left-3 tabular-nums text-[#F5F3EF]">
                  Fig. {String(active + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex items-baseline gap-3">
                  <span className="inline-block h-[6px] w-[6px] rounded-full bg-[#8E9A8B]" aria-hidden="true" />
                  <span className="type-micro text-[#F5F3EF]/80">{m.place}</span>
                </div>
                {/* Logbook ticks: where you are in the story */}
                <div className="grid grid-cols-4 gap-2" aria-hidden="true">
                  {MILESTONES.map((x, i) => (
                    <div key={x.year} className="flex flex-col gap-2">
                      <div className="relative h-[2px] overflow-hidden bg-[#F5F3EF]/15">
                        <motion.div
                          className="absolute inset-0 origin-left bg-[#F5F3EF]"
                          initial={false}
                          animate={{ scaleX: i <= active ? 1 : 0 }}
                          transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
                        />
                      </div>
                      <span
                        className="type-micro tabular-nums transition-colors duration-500"
                        style={{ color: i === active ? "#F5F3EF" : "rgba(245,243,239,.35)" }}
                      >
                        {x.year}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <ol className="border-t border-[#F5F3EF]/12 min-[1024px]:col-span-7">
          {MILESTONES.map((x, i) => (
            <li
              key={x.year}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-index={i}
              className="relative flex flex-col justify-center gap-6 border-b border-[#F5F3EF]/12 py-14 min-[1024px]:min-h-[64svh] min-[1024px]:pl-12"
            >
              <motion.span
                aria-hidden="true"
                className="absolute left-0 top-1/2 -mt-9 hidden w-[2px] bg-[#8E9A8B] min-[1024px]:block"
                initial={false}
                animate={{ height: i === active ? 72 : 0 }}
                transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
              />
              <div
                className="flex flex-col gap-6 transition-opacity duration-700"
                style={{ opacity: !wide || i === active ? 1 : 0.3 }}
              >
                <div className="flex items-baseline justify-between min-[1024px]:justify-start">
                  <span className="text-[44px] font-light leading-none tracking-[-0.05em] tabular-nums min-[1024px]:sr-only">
                    {x.year}
                  </span>
                  <span className="type-micro text-[#F5F3EF]/50">({String(i + 1).padStart(2, "0")}) {x.place}</span>
                </div>
                {!wide ? (
                  <Plate src={x.image} alt="" tone="dark" sizes="100vw" className="aspect-[16/10] w-full" />
                ) : null}
                <h3 className="text-[clamp(30px,3.4vw,52px)] leading-[1] tracking-[-0.04em]">{x.title}</h3>
                <p className="type-body max-w-[46ch] text-[#F5F3EF]/65">{x.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

/* Digits roll independently, so 2016 → 2019 turns only the last wheel. */
const Odometer: React.FC<{ value: string }> = ({ value }) => {
  const reducedMotion = useReducedMotion();
  const prev = useRef(value);
  const dir = Number(value) >= Number(prev.current) ? 1 : -1;
  useEffect(() => {
    prev.current = value;
  }, [value]);

  return (
    <p
      aria-live="polite"
      aria-label={`Year ${value}`}
      className="flex text-[clamp(110px,12.5vw,210px)] font-light leading-[0.8] tracking-[-0.07em] tabular-nums"
    >
      {value.split("").map((d, i) => (
        <span key={i} className="relative inline-block overflow-hidden pb-[0.04em]" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={d}
              className="inline-block"
              initial={reducedMotion ? false : { y: `${dir * 100}%` }}
              animate={{ y: "0%" }}
              exit={{ y: `${-dir * 100}%` }}
              transition={{ duration: 0.75, delay: i * 0.04, ease: [0.76, 0, 0.24, 1] }}
            >
              {d}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </p>
  );
};
