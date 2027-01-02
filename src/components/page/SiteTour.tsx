import { useMotionValueEvent } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useContent } from "../../cms/content";
import { srcSetFor } from "../../cms/images";
import { paren } from "../../cms/text";
import type { Project } from "../../cms/types";
import { measureBox, trimStyle, useContentBox } from "../../hooks/useContentBox";
import { useStopLock } from "../../hooks/useStopLock";
import { useScrollProgress } from "../../motion/scroll";
import { middleOf, pad2 } from "./kit";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { usePinnedTail } from "../../hooks/usePinnedTail";
import { useReducedMotion } from "../../hooks/useStudioUtils";

export type TourScreen = { image: string; alt: string; caption: string };

const host = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

/* A website, shown the way it's used: one browser window held still on the
   page while its screens turn over, one per scroll gesture, with the list of
   screens beside it. Each screenshot is trimmed to the window inside it, so
   the site fills the frame edge to edge. Wide screens with a pointer only;
   everywhere else the screens stack (see Screens in CaseStudyPage). */
export const SiteTour: React.FC<{ items: TourScreen[]; project: Project }> = ({ items, project }) => {
  const L = useContent().work.caseStudy;
  const ref = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState(0);
  const n = items.length;

  // Which screen is up: the stop nearest to where the page is.
  const progress = useScrollProgress(ref, ["start start", "end end"]);
  useMotionValueEvent(progress, "change", (v) => {
    const i = Math.min(n - 1, Math.max(0, Math.round(v * (n - 1))));
    setActive((was) => (was === i ? was : i));
  });

  // One screen per gesture, like the other pinned lists on the site.
  const top = useCallback(() => {
    const el = ref.current;
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  }, []);
  const stops = useCallback(() => items.map((_, i) => Math.round(top() + i * window.innerHeight)), [items, top]);
  useStopLock(stops, n > 1);

  const goTo = (i: number) => {
    const y = Math.round(top() + i * window.innerHeight);
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 0.9, force: true });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  // The window takes the shape of the site inside the first screenshot.
  const box = useContentBox(items[0]?.image ?? "");
  const ratio = box ? box.ratio : 16 / 10;
  const address = project.liveUrl ? host(project.liveUrl) : project.title;

  return (
    <section
      ref={ref}
      aria-label={L.screensLabel}
      className="relative w-full bg-[#F5F3EF]"
      style={{ height: `calc(${n} * 100svh)` }}
    >
      <div className="sticky top-0 flex h-[100svh] items-center">
        <div className="editorial-gutter grid w-full grid-cols-12 items-center gap-3">
          {/* The list of screens */}
          <aside className="col-span-3 flex flex-col gap-8 self-stretch py-[18svh] pr-6">
            <p className="type-micro text-[#52694F]">{paren(L.screensLabel)}</p>
            <ol className="flex flex-col border-t border-[#DEDAD3]">
              {items.map((s, i) => {
                const on = i === active;
                return (
                  <li key={i + s.image} className="border-b border-[#DEDAD3]">
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={on ? "step" : undefined}
                      className="group relative flex min-h-[52px] w-full cursor-pointer items-baseline gap-4 py-4 text-left"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-3 top-0 h-full w-[2px] origin-top bg-[#8E9A8B] transition-transform duration-500"
                        style={{ transform: `scaleY(${on ? 1 : 0})` }}
                      />
                      <span className="type-micro tabular-nums text-[#716D66]">{pad2(i + 1)}</span>
                      <span
                        className="type-small transition-colors duration-300"
                        style={{ color: on ? "#2A2926" : "#6E6B64" }}
                      >
                        {s.caption || s.alt}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="mt-auto">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="type-micro inline-flex min-h-[44px] items-center gap-1.5 text-[#52694F] hover:text-[#2A2926]"
                >
                  {L.liveLabel}
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                </a>
              ) : (
                <p className="type-micro tabular-nums text-[#6E6B64]">
                  {pad2(active + 1)} / {pad2(n)}
                </p>
              )}
            </div>
          </aside>

          {/* The browser window */}
          <div className="col-span-9 flex flex-col items-end gap-4">
            <div
              className="w-full border border-[#DEDAD3] bg-[#ECE9E3]"
              style={{ maxWidth: `calc((100svh - 220px) * ${ratio.toFixed(4)})` }}
            >
              <div className="flex h-9 items-center gap-1.5 border-b border-[#DEDAD3] px-3.5">
                {[0, 1, 2].map((k) => (
                  <span key={k} aria-hidden="true" className="h-2 w-2 rounded-full border border-[#C9C4BB]" />
                ))}
                <span className="type-micro mx-auto truncate px-6 text-[#64615A]">{address}</span>
                <span aria-hidden="true" className="w-[38px]" />
              </div>
              <div className="relative w-full overflow-hidden bg-[#E4E0D9]" style={{ aspectRatio: ratio }}>
                {items.map((s, i) => (
                  <TourShot key={i + s.image} s={s} state={i === active ? "on" : i < active ? "past" : "next"} eager={i === 0} />
                ))}
              </div>
            </div>
            {/* How far through */}
            <div aria-hidden="true" className="flex w-full gap-1.5" style={{ maxWidth: `calc((100svh - 220px) * ${ratio.toFixed(4)})` }}>
              {items.map((_, i) => (
                <span key={i} className="relative h-[2px] flex-1 overflow-hidden bg-[#DEDAD3]">
                  <span
                    className="absolute inset-0 origin-left bg-[#8E9A8B] transition-transform duration-500"
                    style={{ transform: `scaleX(${i <= active ? 1 : 0})` }}
                  />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const TourShot: React.FC<{ s: TourScreen; state: "on" | "past" | "next"; eager?: boolean }> = ({ s, state, eager }) => {
  const box = useContentBox(s.image);
  const shown = state === "on";
  return (
    <div
      className="absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "none" : state === "past" ? "translateY(-3%)" : "translateY(3%)",
      }}
      aria-hidden={!shown}
    >
      <img
        src={s.image}
        srcSet={srcSetFor(s.image)}
        sizes="75vw"
        alt={s.alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        className={box ? "select-none" : "absolute inset-0 h-full w-full select-none object-cover"}
        style={box ? trimStyle(box) : undefined}
      />
    </div>
  );
};

/** One screenshot in a quiet browser window, trimmed to the site inside it. */
export const SiteWindow: React.FC<{ src: string; alt: string; address: string; sizes?: string; className?: string }> = ({
  src,
  alt,
  address,
  sizes = "40vw",
  className = "",
}) => {
  const box = useContentBox(src);
  return (
    <div className={`border border-[#DEDAD3] bg-[#ECE9E3] ${className}`}>
      <div className="flex h-7 items-center gap-1 border-b border-[#DEDAD3] px-2.5">
        {[0, 1, 2].map((k) => (
          <span key={k} aria-hidden="true" className="h-1.5 w-1.5 rounded-full border border-[#C9C4BB]" />
        ))}
        <span className="type-micro mx-auto truncate px-4 text-[10px] text-[#64615A]">{address}</span>
        <span aria-hidden="true" className="w-[26px]" />
      </div>
      <div className="relative w-full overflow-hidden bg-[#E4E0D9]" style={{ aspectRatio: box ? box.ratio : 16 / 10 }}>
        <img
          src={src}
          srcSet={srcSetFor(src)}
          sizes={sizes}
          alt={alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          className={box ? "select-none" : "absolute inset-0 h-full w-full select-none object-cover"}
          style={box ? trimStyle(box) : undefined}
        />
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------------------
   Inside a website: the chapters of a website project, told beside the site.
   One wide browser window is held on the left while the points pass on the
   right; each point turns the window to its own screen, trimmed to the site
   inside the exported picture. One point per scroll gesture, like every
   pinned list on the site. Phones put each screen in a small window above
   its point.
   ------------------------------------------------------------------------- */

export type SiteChapter = { key: string; image: string; alt: string; kicker: string; title: string; text: string };

/** The shape (width ÷ height) of the site inside each screenshot, once known. */
function useShapes(srcs: string[]): (number | undefined)[] {
  const [shapes, setShapes] = useState<(number | undefined)[]>(() => srcs.map(() => undefined));
  const key = srcs.join("|");
  useEffect(() => {
    let live = true;
    srcs.forEach((src, i) => {
      measureBox(src).then((b) => {
        if (!live || !b) return;
        setShapes((was) => {
          const next = was.slice(0, srcs.length);
          next[i] = b.ratio;
          return next;
        });
      });
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return shapes;
}

/** A trimmed screenshot that covers a frame of any shape. */
const CoverShot: React.FC<{ src: string; alt: string; frameRatio: number; sizes: string; eager?: boolean }> = ({
  src,
  alt,
  frameRatio,
  sizes,
  eager,
}) => {
  const box = useContentBox(src);
  if (!box) {
    return (
      <img
        src={src}
        srcSet={srcSetFor(src)}
        sizes={sizes}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-cover"
      />
    );
  }
  // Fit the site's own shape over the frame, cropping only what overflows.
  const wide = box.ratio >= frameRatio;
  const inner: React.CSSProperties = wide
    ? { height: "100%", width: `${(box.ratio / frameRatio) * 100}%`, left: `${-((box.ratio / frameRatio) * 100 - 100) / 2}%`, top: 0 }
    : { width: "100%", height: `${(frameRatio / box.ratio) * 100}%`, top: `${-((frameRatio / box.ratio) * 100 - 100) / 2}%`, left: 0 };
  return (
    <div className="absolute overflow-hidden" style={inner}>
      <img
        src={src}
        srcSet={srcSetFor(src)}
        sizes={sizes}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        className="select-none"
        style={trimStyle(box)}
      />
    </div>
  );
};

const Chrome: React.FC<{ address: string; dark: boolean; right?: React.ReactNode; small?: boolean }> = ({ address, dark, right, small }) => (
  <div
    className={`flex items-center gap-1.5 border-b px-3.5 ${small ? "h-7" : "h-10"} ${
      dark ? "border-[#F5F3EF]/10 bg-[#242320]" : "border-[#DEDAD3] bg-[#ECE9E3]"
    }`}
  >
    {[0, 1, 2].map((k) => (
      <span key={k} aria-hidden="true" className={`h-2 w-2 rounded-full border ${dark ? "border-[#F5F3EF]/25" : "border-[#C9C4BB]"}`} />
    ))}
    <span className={`type-micro mx-auto truncate px-6 ${dark ? "text-[#F5F3EF]/60" : "text-[#64615A]"}`}>{address}</span>
    <span className={`type-micro min-w-[38px] text-right tabular-nums ${dark ? "text-[#F5F3EF]/60" : "text-[#64615A]"}`}>{right}</span>
  </div>
);

export const SiteChapters: React.FC<{ chapters: SiteChapter[]; project: Project; dark?: boolean }> = ({ chapters, project, dark = false }) => {
  const reduced = useReducedMotion();
  const wide = useMediaQuery("(min-width: 1024px)");
  const fine = useMediaQuery("(pointer: fine)");
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const tail = usePinnedTail(stickyRef, refs, wide, chapters.length);
  const address = project.liveUrl ? host(project.liveUrl) : project.title;

  const stops = useCallback(() => refs.current.filter(Boolean).map((el) => middleOf(el as HTMLElement)), []);
  useStopLock(stops, wide && fine && !reduced && chapters.length > 1);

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
  }, [wide]);

  // Each screen keeps its own shape: the window eases to it as the points
  // change, so no screen is cropped or letterboxed.
  const shapes = useShapes(chapters.map((c) => c.image));
  const ratio = Math.min(2.4, Math.max(1.3, shapes[active] ?? shapes.find(Boolean) ?? 16 / 9));
  const widest = Math.min(2.4, Math.max(1.3, Math.max(...shapes.map((r) => r ?? 0), 16 / 10)));
  const screenRef = useRef<HTMLDivElement | null>(null);
  const [screenW, setScreenW] = useState(0);
  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScreenW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [wide]);

  const line = dark ? "border-[#F5F3EF]/12" : "border-[#DEDAD3]";
  const soft = dark ? "text-[#F5F3EF]/60" : "text-[#6E6B64]";
  const faint = dark ? "text-[#F5F3EF]/60" : "text-[#716D66]";
  const frame = dark ? "border-[#F5F3EF]/12 bg-[#2A2926]" : "border-[#DEDAD3] bg-[#E4E0D9]";

  return (
    <div className="grid grid-cols-1 gap-3 min-[1024px]:grid-cols-12">
      {wide ? (
        <div className="col-span-7">
          <div ref={stickyRef} className="sticky" style={{ top: "max(96px, calc(50svh - 24vw))" }}>
            <div className={`border ${frame}`} style={{ maxWidth: `calc((100svh - 230px) * ${widest.toFixed(4)})` }}>
              <Chrome address={address} dark={dark} right={`${pad2(active + 1)} / ${pad2(chapters.length)}`} />
              <div
                ref={screenRef}
                className="relative w-full overflow-hidden transition-[height] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={screenW ? { height: Math.round(screenW / ratio) } : { aspectRatio: ratio }}
                aria-hidden="true"
              >
                {chapters.map((x, i) => {
                  const on = i === active;
                  return (
                    <div
                      key={x.key}
                      className="absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{
                        opacity: on ? 1 : 0,
                        transform: on || reduced ? "none" : i < active ? "translateY(-2.5%) scale(1.01)" : "translateY(2.5%) scale(1.01)",
                      }}
                    >
                      <CoverShot src={x.image} alt="" frameRatio={shapes[i] ?? ratio} sizes="60vw" eager={i === 0} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <ol className={`border-t ${line} min-[1024px]:col-span-4 min-[1024px]:col-start-9`} style={wide ? { paddingBottom: tail } : undefined}>
        {chapters.map((x, i) => {
          const on = !wide || i === active;
          return (
            <li
              key={x.key}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-index={i}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              className={`relative border-b ${line} py-8 transition-opacity duration-500 min-[1024px]:flex min-[1024px]:min-h-[52svh] min-[1024px]:flex-col min-[1024px]:justify-center min-[1024px]:py-14`}
              style={{ opacity: on ? 1 : 0.32 }}
            >
              {!wide ? (
                <div className={`mb-6 border ${frame}`}>
                  <Chrome address={address} dark={dark} small />
                  <div className="relative w-full overflow-hidden" style={{ aspectRatio: shapes[i] ?? 16 / 10 }}>
                    <CoverShot src={x.image} alt={x.alt} frameRatio={shapes[i] ?? 16 / 10} sizes="100vw" />
                  </div>
                </div>
              ) : (
                <span className="sr-only">{x.alt}</span>
              )}
              <div className="flex flex-col gap-3">
                <span className={`type-micro tabular-nums ${faint}`}>
                  {pad2(i + 1)} — {x.kicker}
                </span>
                <h3 className="text-[24px] leading-[1.15] tracking-[-0.025em] min-[1200px]:text-[30px]">{x.title}</h3>
                <p className={`type-body max-w-[40ch] ${soft}`}>{x.text}</p>
              </div>
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 hidden h-[2px] w-full origin-left bg-[#8E9A8B] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] min-[1024px]:block"
                style={{ transform: `scaleX(${i === active ? 1 : 0})` }}
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
};
