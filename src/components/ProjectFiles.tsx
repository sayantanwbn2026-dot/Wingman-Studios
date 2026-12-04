import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { FrostedFolderLookbook } from "@/components/ui/frosted-folder-lookbook";
import { useContent } from "../cms/content";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { EASE_EDITORIAL, Reveal } from "../motion/primitives";
import { paren } from "../cms/text";

/* Project Files: one folder per discipline on a dark table. The tabs swap which
   folder is out; the folder itself is the frosted-folder component, re-toned to
   the studio palette (see .wm-files overrides in index.css). As the section
   scrolls in, the table opens from a narrow slot to full bleed. */
/* Nothing to show until the CMS has at least one file. */
export const ProjectFiles: React.FC = () => (useContent().projectFiles.items.length ? <ProjectFilesInner /> : null);

const ProjectFilesInner: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const { home, projectFiles } = useContent();
  const pf = home.projectFiles;
  const PROJECT_FILES = projectFiles.items.map((f, i) => ({ ...f, id: f.id || `file-${i}` }));
  const [activeId, setActiveId] = useState(PROJECT_FILES[0]?.id ?? "");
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
  // The corner label waits for the curtains, so it is never half covered.
  const labelOpacity = useTransform(p, [0.72, 1], [0, 1]);

  // Direction of travel (1 = next, -1 = previous) so the incoming folder
  // slides in from the side it was asked for.
  const [dir, setDir] = useState(1);
  const select = (id: string, d?: number) => {
    if (id === activeId) return;
    const to = PROJECT_FILES.findIndex((f) => f.id === id);
    setDir(d ?? (to > activeIndex ? 1 : -1));
    setIsOpen(false);
    setActiveId(id);
  };
  const n = PROJECT_FILES.length;
  const neighbour = (d: number) => PROJECT_FILES[(activeIndex + d + n) % n];
  const go = (d: number) => select(neighbour(d).id, d);

  // Arrow keys browse the files while the pointer is over the table.
  const overStage = useRef(false);
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!overStage.current || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === "ArrowRight") goRef.current(1);
      else if (e.key === "ArrowLeft") goRef.current(-1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Tabs follow the ARIA pattern: arrows, Home and End move between them.
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onTabKey = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: activeIndex + 1, ArrowLeft: activeIndex - 1, Home: 0, End: n - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const to = (map[e.key] + n) % n;
    select(PROJECT_FILES[to].id, e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : undefined);
    tabRefs.current[to]?.focus();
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
          <p className="type-micro text-[#6E6B64]">{paren(pf.label)}</p>
          <div className="flex items-baseline gap-2.5 pt-1">
            <span className="font-light text-[22px] min-[810px]:text-[26px] leading-none tracking-[-0.02em] tabular-nums text-[#2A2926]">
              {String(activeIndex + 1).padStart(2, "0")}
            </span>
            <span className="type-micro text-[#6E6B64]">
              of {String(PROJECT_FILES.length).padStart(2, "0")} {pf.countLabel}
            </span>
          </div>
        </Reveal>

        <div className="min-[810px]:col-span-8 flex flex-col gap-7">
          <Reveal delay={0.06}>
            <h2 id="project-files-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
              {pf.title}{" "}
              <span className="text-[#6E6B64]">
                {pf.muted}
              </span>
            </h2>
          </Reveal>

          {/* Folder tabs — the active marker slides between them */}
          <Reveal delay={0.12}>
            <div
              role="tablist"
              aria-label="Project disciplines"
              onKeyDown={onTabKey}
              className="relative flex flex-wrap gap-x-1 gap-y-2 border-b border-[#DEDAD3]"
            >
              {PROJECT_FILES.map((file, i) => {
                const selected = file.id === active.id;
                return (
                  <button
                    key={file.id}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    role="tab"
                    type="button"
                    tabIndex={selected ? 0 : -1}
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
                        selected ? "text-[#2A2926]" : "text-[#6E6B64] group-hover:text-[#2A2926]"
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
        data-cursor-label={isOpen ? pf.closeLabel : pf.openLabel}
        className="parallax-layer relative w-full overflow-hidden bg-[#1C1B19]"
        style={reducedMotion ? undefined : { scale: stageScale }}
        onPointerEnter={() => {
          overStage.current = true;
        }}
        onPointerLeave={() => {
          overStage.current = false;
        }}
      >
        {reducedMotion ? null : (
          <>
            <motion.div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[9%] origin-left bg-[#F5F3EF]" style={{ scaleX: curtain }} />
            <motion.div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[9%] origin-right bg-[#F5F3EF]" style={{ scaleX: curtain }} />
          </>
        )}
        {/* File label pinned to the table corner */}
        <motion.div
          className="pointer-events-none absolute left-0 right-0 top-0 z-10 editorial-gutter flex flex-col items-start gap-1.5 pt-5 min-[810px]:flex-row min-[810px]:items-center min-[810px]:justify-between"
          style={reducedMotion ? undefined : { opacity: labelOpacity }}
        >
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
          <span className="type-micro text-[#F5F3EF]/60">
            {touch ? (isOpen ? pf.hintSwipeClose : pf.hintSwipeOpen) : isOpen ? pf.hintEsc : pf.hintClick}
          </span>
        </motion.div>

        {/* Carousel: previous / next, each named for the file it leads to */}
        {[-1, 1].map((d) => {
          const f = neighbour(d);
          const Icon = d < 0 ? ArrowLeft : ArrowRight;
          return (
            <button
              key={d}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                go(d);
              }}
              aria-label={`${d < 0 ? "Previous" : "Next"} file: ${f.label}`}
              data-cursor-label={d < 0 ? "Previous" : "Next"}
              className={`group absolute top-1/2 z-[15] hidden -translate-y-1/2 cursor-pointer flex-col gap-3 min-[810px]:flex ${
                d < 0 ? "left-5 items-start min-[1200px]:left-10" : "right-5 items-end min-[1200px]:right-10"
              }`}
            >
              <span className="grid h-12 w-12 place-items-center border border-[#F5F3EF]/20 text-[#F5F3EF] transition-colors duration-300 group-hover:border-[#F5F3EF] group-hover:bg-[#F5F3EF] group-hover:text-[#1C1B19]">
                <Icon
                  className={`h-4 w-4 transition-transform duration-300 ${d < 0 ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"}`}
                  strokeWidth={1.5}
                />
              </span>
              <span className="type-micro flex gap-1.5 text-[#F5F3EF]/60 transition-colors duration-300 group-hover:text-[#F5F3EF]/80">
                <span className="tabular-nums">0{PROJECT_FILES.indexOf(f) + 1}</span>
                <span>{f.label}</span>
              </span>
            </button>
          );
        })}

        {/* Pager */}
        <div className="absolute bottom-5 left-5 z-[15] hidden items-center gap-3 min-[810px]:flex min-[1200px]:left-10">
          <span className="type-micro tabular-nums text-[#F5F3EF]/70">
            0{activeIndex + 1} / 0{n}
          </span>
          <span className="flex">
            {PROJECT_FILES.map((f, i) => (
              <button
                key={f.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  select(f.id);
                }}
                aria-label={`Show ${f.label}`}
                aria-current={i === activeIndex ? "true" : undefined}
                className="group grid h-10 min-w-10 cursor-pointer place-items-center"
              >
                <span
                  className={`block h-[2px] transition-[width,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    i === activeIndex ? "w-8 bg-[#F5F3EF]" : "w-4 bg-[#F5F3EF]/25 group-hover:bg-[#F5F3EF]/60"
                  }`}
                />
              </button>
            ))}
          </span>
        </div>

        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={active.id}
            custom={dir}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: reducedMotion ? 0 : d * 90, rotate: reducedMotion ? 0 : d * 1.4 }),
              center: { opacity: 1, x: 0, rotate: 0 },
              exit: (d: number) => ({ opacity: 0, x: reducedMotion ? 0 : d * -70, rotate: reducedMotion ? 0 : d * -1 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
          >
            <FrostedFolderLookbook
              title={active.title}
              subtitle={active.subtitle}
              line={active.line}
              footer={active.footer}
              wordmark={pf.wordmark}
              sheets={active.sheets}
              openLabel={pf.openLabel}
              closeLabel={pf.closeLabel}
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
