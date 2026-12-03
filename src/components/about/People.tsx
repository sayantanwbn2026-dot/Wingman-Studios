import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import React, { useState } from "react";
import { type Discipline, PEOPLE } from "../../data/aboutData";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useReducedMotion } from "../../hooks/useStudioUtils";
import { EASE_EDITORIAL, Reveal, Stagger, StaggerItem } from "../../motion/primitives";
import { WingMark } from "../WingMark";

const FILTERS: ("All" | Discipline)[] = ["All", "Brand", "Web", "Growth", "Strategy"];

/* People: a typographic roster rather than a wall of headshots. Filtering
   dims the rows that don't match instead of removing them, so nothing jumps
   and everyone stays where you last saw them. On a desktop pointer a card
   follows the cursor with the person's monogram and what they spend their
   days on; on touch that line simply sits in the row. */
export const People: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine) and (min-width: 1024px)");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [hovered, setHovered] = useState<number | null>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 320, damping: 32, mass: 0.5 });
  const y = useSpring(my, { stiffness: 320, damping: 32, mass: 0.5 });

  const counts = FILTERS.map((f) => (f === "All" ? PEOPLE.length : PEOPLE.filter((p) => p.discipline === f).length));
  const person = hovered !== null ? PEOPLE[hovered] : null;

  return (
    <section id="people" aria-labelledby="people-heading" className="section-pb w-full bg-[#F5F3EF]">
      <div className="editorial-gutter grid grid-cols-1 gap-8 pb-10 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-14">
        <Reveal className="flex flex-col gap-3 min-[810px]:col-span-4">
          <p className="type-micro text-[#6E6B64]">(03) People</p>
          <div className="flex items-baseline gap-2.5 pt-1">
            <span className="text-[22px] font-light leading-none tracking-[-0.02em] tabular-nums text-[#2A2926] min-[810px]:text-[26px]">
              06
            </span>
            <span className="type-micro text-[#8A867E]">People, one team</span>
          </div>
        </Reveal>
        <div className="flex flex-col gap-8 min-[810px]:col-span-8">
          <Reveal delay={0.06}>
            <h2 id="people-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
              The people on the first call.{" "}
              <span className="text-[#6E6B64]">Two founders, four specialists, nobody whose job is to pass messages along.</span>
            </h2>
          </Reveal>

          {/* Filters */}
          <Reveal delay={0.1}>
            <div role="group" aria-label="Filter by discipline" className="flex flex-wrap gap-2">
              {FILTERS.map((f, i) => {
                const on = f === filter;
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setFilter(f)}
                    className={`type-micro inline-flex min-h-[40px] cursor-pointer items-center gap-2 border px-3.5 transition-colors duration-300 ${
                      on
                        ? "border-[#2A2926] bg-[#2A2926] text-[#F5F3EF]"
                        : "border-[#DEDAD3] text-[#2A2926] hover:border-[#2A2926]"
                    }`}
                  >
                    {f}
                    <span className="tabular-nums text-[#A9A59D]">{counts[i]}</span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>

      <div
        className="editorial-gutter"
        onPointerMove={(e) => {
          mx.set(e.clientX);
          my.set(e.clientY);
        }}
        onPointerLeave={() => setHovered(null)}
      >
        <Stagger step={0.06} className="border-t border-[#DEDAD3]">
          {PEOPLE.map((p, i) => {
            const match = filter === "All" || p.discipline === filter;
            return (
              <StaggerItem key={p.name} y={12}>
                <div
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") {
                      mx.set(e.clientX);
                      my.set(e.clientY);
                      x.jump(e.clientX);
                      y.jump(e.clientY);
                      setHovered(i);
                    }
                  }}
                  aria-hidden={!match || undefined}
                  className="group grid grid-cols-12 items-baseline gap-x-3 gap-y-1 border-b border-[#DEDAD3] py-6 transition-opacity duration-500 min-[810px]:py-7"
                  style={{ opacity: match ? 1 : 0.22 }}
                >
                  <span className="type-micro col-span-2 tabular-nums text-[#A9A59D] min-[810px]:col-span-1">
                    {p.initials}
                  </span>
                  <div className="col-span-10 flex flex-col gap-1.5 min-[810px]:col-span-5">
                    <span className="text-[clamp(28px,3.4vw,48px)] leading-[1] tracking-[-0.04em] text-[#2A2926] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5">
                      {p.name}
                    </span>
                    <span className={`type-small text-[#8A867E] ${finePointer ? "sr-only" : ""}`}>{p.focus}</span>
                  </div>
                  <span className="type-small col-span-10 col-start-3 text-[#2A2926] min-[810px]:col-span-3 min-[810px]:col-start-auto">
                    {p.role}
                  </span>
                  <span className="type-small col-span-5 col-start-3 text-[#6E6B64] min-[810px]:col-span-2 min-[810px]:col-start-auto">
                    {p.city}
                  </span>
                  <span className="type-micro col-span-5 flex items-center justify-end gap-2 text-[#8A867E] min-[810px]:col-span-1">
                    {p.founder ? (
                      <span className="inline-block h-[6px] w-[6px] rounded-full bg-[#8E9A8B]" title="Founder" />
                    ) : null}
                    {p.discipline}
                  </span>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
        <p className="type-micro flex items-center gap-2 pt-5 text-[#8A867E]">
          <span className="inline-block h-[6px] w-[6px] rounded-full bg-[#8E9A8B]" aria-hidden="true" />
          Founder
        </p>
      </div>

      {/* Cursor card */}
      {finePointer && !reducedMotion ? (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[60]"
          style={{ x, y }}
        >
          <AnimatePresence>
            {person ? (
              <motion.div
                key="card"
                className="relative ml-6 mt-6 flex h-[300px] w-[240px] flex-col justify-between overflow-hidden bg-[#1C1B19] p-5 text-[#F5F3EF]"
                initial={{ clipPath: "inset(100% 0 0 0)" }}
                animate={{ clipPath: "inset(0% 0 0 0)" }}
                exit={{ clipPath: "inset(0 0 100% 0)" }}
                transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
              >
                <div className="flex items-baseline justify-between">
                  <span className="type-micro text-[#F5F3EF]/60">{person.discipline}</span>
                  <span className="type-micro text-[#F5F3EF]/60">{person.city}</span>
                </div>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={person.name}
                    className="flex flex-col gap-4"
                    initial={{ y: 24, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -24, opacity: 0 }}
                    transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
                  >
                    <span className="text-[96px] font-light leading-[0.8] tracking-[-0.07em]">{person.initials}</span>
                    <span className="type-small text-[#F5F3EF]/70">{person.focus}</span>
                  </motion.div>
                </AnimatePresence>
                <WingMark className="absolute -right-6 top-14 w-[150px] text-[#F5F3EF]/[0.06]" />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>
      ) : null}
    </section>
  );
};
