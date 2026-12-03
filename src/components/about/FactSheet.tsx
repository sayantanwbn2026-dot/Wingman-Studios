import { animate, useInView } from "framer-motion";
import React, { useEffect, useRef } from "react";
import { FACTS, type Fact } from "../../data/aboutData";
import { useReducedMotion } from "../../hooks/useStudioUtils";
import { Reveal, Stagger, StaggerItem } from "../../motion/primitives";

/* Fact sheet: the studio as a spec sheet — label, dotted leader, value —
   because that's how people scan facts (left edge for the label, right edge
   for the answer). Two short columns of four keep each group well inside
   what a reader holds at once. Numbers count up the first time they're seen. */
export const FactSheet: React.FC = () => {
  const columns = [FACTS.slice(0, 4), FACTS.slice(4)];

  return (
    <section id="facts" aria-labelledby="facts-heading" className="section-py editorial-gutter w-full bg-[#F5F3EF]">
      <div className="grid grid-cols-1 gap-8 pb-12 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-16">
        <Reveal className="flex flex-col gap-3 min-[810px]:col-span-4">
          <p className="type-micro text-[#6E6B64]">(05) Fact sheet</p>
        </Reveal>
        <Reveal delay={0.06} className="min-[810px]:col-span-8">
          <h2 id="facts-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
            The short version.{" "}
            <span className="text-[#6E6B64]">For the procurement form, the board deck, or the friend who asks who we are.</span>
          </h2>
        </Reveal>
      </div>

      <div className="grid grid-cols-1 gap-x-10 min-[1024px]:grid-cols-2">
        {columns.map((col, c) => (
          <Stagger key={c} step={0.07} className={`border-t border-[#DEDAD3] ${c === 1 ? "max-[1023px]:border-t-0" : ""}`}>
            {col.map((f) => (
              <StaggerItem key={f.label} y={8}>
                <FactRow fact={f} />
              </StaggerItem>
            ))}
          </Stagger>
        ))}
      </div>
    </section>
  );
};

const FactRow: React.FC<{ fact: Fact }> = ({ fact }) => (
  <div className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-3 border-b border-[#DEDAD3] py-5 transition-colors duration-500 hover:bg-[#ECE9E3] min-[810px]:py-6">
    <span className="flex flex-col gap-1">
      <span className="type-small text-[#2A2926]">{fact.label}</span>
      <span className="type-micro text-[#A9A59D] transition-colors duration-300 group-hover:text-[#6E6B64]">{fact.note}</span>
    </span>
    <span aria-hidden="true" className="mb-[0.4em] self-end border-b border-dotted border-[#C9C5BD]" />
    <span className="text-[clamp(32px,3.6vw,56px)] font-light leading-[0.9] tracking-[-0.05em] tabular-nums text-[#2A2926]">
      {typeof fact.value === "number" ? <Count value={fact.value} pad={fact.pad} /> : fact.value}
    </span>
  </div>
);

/* Counts up once; years count from a century back so 2019 doesn't spin
   through two thousand numbers. Written to the DOM, not state. */
const Count: React.FC<{ value: number; pad?: number }> = ({ value, pad = 0 }) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduced = useReducedMotion();
  const text = (v: number) => String(Math.round(v)).padStart(pad, "0");

  useEffect(() => {
    const node = ref.current;
    if (!node || !inView || reduced) return;
    const from = value > 1000 ? value - 100 : 0;
    const controls = animate(from, value, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        node.textContent = text(v);
      },
    });
    return () => controls.stop();
  }, [inView, value, reduced]);

  return (
    <span ref={ref} aria-label={text(value)}>
      {reduced ? text(value) : text(value > 1000 ? value - 100 : 0)}
    </span>
  );
};
