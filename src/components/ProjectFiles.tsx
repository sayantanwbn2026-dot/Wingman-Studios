import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import React, { useRef, useState } from "react";
import { FrostedFolderLookbook } from "@/components/ui/frosted-folder-lookbook";
import { PROJECT_FILES } from "../data/studioData";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { EASE_EDITORIAL, Reveal } from "../motion/primitives";

/* Project Files: one folder per discipline on a dark table. The tabs swap which
   folder is out; the folder itself is the frosted-folder component, re-toned to
   the studio palette (see .wm-files overrides in index.css). As the section
   scrolls in, the table opens from a narrow slot to full bleed. */
export const ProjectFiles: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState(PROJECT_FILES[0].id);
  const [isOpen, setIsOpen] = useState(false);
  const touch = useMediaQuery("(hover: none) and (pointer: coarse)");
  const active = PROJECT_FILES.find((f) => f.id === activeId) ?? PROJECT_FILES[0];
  const activeIndex = PROJECT_FILES.findIndex((f) => f.id === active.id);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "start 0.25"],
  });
  const p = useSpring(scrollYProgress, { stiffness: 220, damping: 40, mass: 0.4 });
  // The table opens out from the middle. Two page-coloured curtains scale
  // away at the edges: transform only, so it stays cheap on phones (an
  // animated clip-path repaints the whole frosted stage every frame).
  const curtain = useTransform(p, [0, 1], [1, 0]);
  const stageScale = useTransform(p, [0, 1], [0.96, 1]);

  const select = (id: string) => {
    if (id === activeId) return;
    setIsOpen(false);
    setActiveId(id);
  };

  return (
    <section
      id="project-files"
      aria-labelledby="project-files-heading"
      className="wm-files relative w-full bg-[#F5F3EF] section-py"
    >
      {/* Heading row */}
      <div className="editorial-gutter grid grid-cols-1 gap-8 pb-10 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-14">
        <Reveal className="min-[810px]:col-span-4 flex flex-col gap-3">
          <p className="type-micro text-[#6E6B64]">(Project files)</p>
          <div className="flex items-baseline gap-2.5 pt-1">
            <span className="font-light text-[22px] min-[810px]:text-[26px] leading-none tracking-[-0.02em] tabular-nums text-[#2A2926]">
              {String(activeIndex + 1).padStart(2, "0")}
            </span>
            <span className="type-micro text-[#8A867E]">
              of {String(PROJECT_FILES.length).padStart(2, "0")} on the table
            </span>
          </div>
        </Reveal>

        <div className="min-[810px]:col-span-8 flex flex-col gap-7">
          <Reveal delay={0.06}>
            <h2 id="project-files-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
              Open a file.{" "}
              <span className="text-[#6E6B64]">
                Every sheet inside is shipped work, sorted by discipline.
              </span>
            </h2>
          </Reveal>

          {/* Folder tabs — the active marker slides between them */}
          <Reveal delay={0.12}>
            <div
              role="tablist"
              aria-label="Project disciplines"
              className="relative flex flex-wrap gap-x-1 gap-y-2 border-b border-[#DEDAD3]"
            >
              {PROJECT_FILES.map((file, i) => {
                const selected = file.id === active.id;
                return (
                  <button
                    key={file.id}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls="project-files-stage"
                    onClick={() => select(file.id)}
                    data-cursor-label={selected ? undefined : "Switch"}
                    className="group relative flex cursor-pointer items-baseline gap-2 px-3 pb-3.5 pt-2 outline-none first:pl-0"
                  >
                    <span
                      className={`type-micro tabular-nums transition-colors duration-300 ${
                        selected ? "text-[#2A2926]" : "text-[#A9A59D] group-hover:text-[#6E6B64]"
                      }`}
                    >
                      0{i + 1}
                    </span>{" "}
                    <span
                      className={`type-small transition-colors duration-300 ${
                        selected ? "text-[#2A2926]" : "text-[#8A867E] group-hover:text-[#2A2926]"
                      }`}
                    >
                      {file.label}
                    </span>
                    {selected ? (
                      <motion.span
                        layoutId="file-tab-marker"
                        className="absolute inset-x-0 -bottom-px h-[2px] bg-[#2A2926]"
                        transition={{ type: "spring", stiffness: 420, damping: 38 }}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </Reveal>

          <AnimatePresence mode="wait">
            <motion.p
              key={active.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
              className="type-small max-w-[52ch] text-[#6E6B64]"
            >
              {active.summary}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* The table */}
      <motion.div
        ref={stageRef}
        id="project-files-stage"
        role="tabpanel"
        aria-label={`${active.label} project file`}
        data-cursor-label={isOpen ? "Close" : "Open file"}
        className="parallax-layer relative w-full overflow-hidden bg-[#1C1B19]"
        style={reducedMotion ? undefined : { scale: stageScale }}
      >
        {reducedMotion ? null : (
          <>
            <motion.div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[9%] origin-left bg-[#F5F3EF]" style={{ scaleX: curtain }} />
            <motion.div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[9%] origin-right bg-[#F5F3EF]" style={{ scaleX: curtain }} />
          </>
        )}
        {/* File label pinned to the table corner */}
        <div className="pointer-events-none absolute left-0 right-0 top-0 z-10 editorial-gutter flex flex-col items-start gap-1.5 pt-5 min-[810px]:flex-row min-[810px]:items-center min-[810px]:justify-between">
          <AnimatePresence mode="wait">
            <motion.span
              key={active.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
              className="type-micro text-[#F5F3EF]/70"
            >
              {active.title} — {active.subtitle}
            </motion.span>
          </AnimatePresence>
          <span className="type-micro text-[#F5F3EF]/40">
            {touch ? (isOpen ? "Swipe right to close" : "Swipe left to open") : isOpen ? "Esc to close" : "Click the folder"}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 28, rotate: -1.2 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, y: -18, rotate: 0.8 }}
            transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
          >
            <FrostedFolderLookbook
              title={active.title}
              subtitle={active.subtitle}
              line={active.line}
              footer={active.footer}
              wordmark="Wingman"
              sheets={active.sheets}
              openLabel="Open file"
              closeLabel="Close file"
              tint="#8E9A8B"
              paper="#F5F3EF"
              background="#1C1B19"
              height="min(92svh, 900px)"
              onOpenChange={setIsOpen}
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </section>
  );
};
