import { motion } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";
import { useContent } from "../../cms/content";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useReducedMotion } from "../../hooks/useStudioUtils";
import { Reveal } from "../../motion/primitives";
import { Plate } from "../Plate";
import { paren } from "../../cms/text";

/* Story: the entries in the home page's row style. On desktop a photo sits
   pinned beside them; whichever entry is in the middle of the screen (or
   under the pointer) brings its photo up over the last, and scrolling back
   wipes it down again. Phones get each photo inline.

   The photo is never taller than the screen below the header, and the list
   keeps enough room after its last entry for the photo to stay pinned while
   every entry passes the middle — otherwise a short list (or a short screen)
   pushes it up under the header before the later entries are reached. */
const STICKY_TOP = 96;

export const Story: React.FC = () => (useContent().about.story.milestones.length ? <StoryInner /> : null);

const StoryInner: React.FC = () => {
  const story = useContent().about.story;
  const MILESTONES = story.milestones;
  const reduced = useReducedMotion();
  const wide = useMediaQuery("(min-width: 1024px)");
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const stickyRef = useRef<HTMLDivElement>(null);
  const [tail, setTail] = useState(0);

  // Room after the last entry: enough that the photo is still pinned, whole,
  // until that entry's centre has risen to a third of the way up the screen.
  useEffect(() => {
    if (!wide) return;
    const measure = () => {
      const photo = stickyRef.current?.offsetHeight ?? 0;
      const last = refs.current[refs.current.length - 1]?.offsetHeight ?? 0;
      setTail(Math.max(0, Math.round(STICKY_TOP + photo - window.innerHeight * 0.33 - last / 2)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stickyRef.current) ro.observe(stickyRef.current);
    refs.current.forEach((el) => el && ro.observe(el));
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [wide, MILESTONES.length]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }),
      { rootMargin: "-48% 0px -48% 0px" }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="story" aria-labelledby="story-heading" className="section-py w-full bg-[#1C1B19] text-[#F5F3EF]">
      <div className="editorial-gutter grid grid-cols-1 gap-8 pb-12 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-16">
        <Reveal className="min-[810px]:col-span-4">
          <p className="type-micro text-[#F5F3EF]/60">{paren(story.label)}</p>
        </Reveal>
        <Reveal delay={0.06} className="min-[810px]:col-span-8">
          <h2 id="story-heading" className="type-lead max-w-[46ch]">
            {story.title}{" "}
            <span className="text-[#F5F3EF]/60">{story.muted}</span>
          </h2>
        </Reveal>
      </div>

      <div className="editorial-gutter grid grid-cols-1 gap-3 min-[1024px]:grid-cols-12">
        {wide ? (
          <div className="col-span-4">
            <div
              ref={stickyRef}
              className="sticky"
              style={{ top: STICKY_TOP, width: "min(100%, calc((100svh - 150px) * 0.8))" }}
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-[#2A2926]" aria-hidden="true">
                {MILESTONES.map((x, i) => (
                  <motion.div
                    key={i + x.year}
                    className="absolute inset-0"
                    initial={false}
                    animate={{ clipPath: i <= active ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)" }}
                    transition={{ duration: reduced ? 0 : 0.9, ease: [0.76, 0, 0.24, 1] }}
                  >
                    <Plate
                      src={x.image}
                      alt=""
                      tone="dark"
                      sizes="34vw"
                      className="h-full w-full"
                      imgClassName={`transition-transform duration-[1.4s] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        i === active || reduced ? "scale-100" : "scale-[1.12]"
                      }`}
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        <ol
          className="border-t border-[#F5F3EF]/12 min-[1024px]:col-span-7 min-[1024px]:col-start-6"
          style={wide ? { paddingBottom: tail } : undefined}
        >
          {MILESTONES.map((x, i) => {
            const on = !wide || i === active;
            return (
              <li
                key={i + x.year}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                data-index={i}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                className="relative border-b border-[#F5F3EF]/12 py-7 transition-opacity duration-500 min-[1024px]:py-12"
                style={{ opacity: on ? 1 : 0.35 }}
              >
                {!wide ? (
                  <Plate src={x.image} alt="" tone="dark" sizes="100vw" className="mb-6 aspect-[16/10] w-full" />
                ) : null}
                <div className="grid grid-cols-12 items-baseline gap-x-3 gap-y-2">
                  <span className="type-micro col-span-3 tabular-nums text-[#F5F3EF]/60 min-[810px]:col-span-2">{x.year}</span>
                  <div className="col-span-9 flex flex-col gap-2 min-[810px]:col-span-7">
                    <h3 className="text-[22px] leading-[1.15] tracking-[-0.02em] min-[810px]:text-[24px]">{x.title}</h3>
                    <p className="type-small max-w-[46ch] text-[#F5F3EF]/60">{x.text}</p>
                  </div>
                  <span className="type-micro col-span-9 col-start-4 text-[#F5F3EF]/50 min-[810px]:col-span-3 min-[810px]:col-start-auto min-[810px]:text-right">
                    {x.place}
                  </span>
                </div>
                {/* Sage tick marks the entry in focus */}
                <motion.span
                  aria-hidden="true"
                  className="absolute left-0 top-0 hidden h-[2px] origin-left bg-[#8E9A8B] min-[1024px]:block"
                  style={{ width: "100%" }}
                  initial={false}
                  animate={{ scaleX: i === active ? 1 : 0 }}
                  transition={{ duration: reduced ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
                />
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};
