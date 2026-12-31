import { useMotionValueEvent } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import React, { useCallback, useRef, useState } from "react";
import { useContent } from "../../cms/content";
import { srcSetFor } from "../../cms/images";
import { paren } from "../../cms/text";
import type { Project } from "../../cms/types";
import { trimStyle, useContentBox } from "../../hooks/useContentBox";
import { useStopLock } from "../../hooks/useStopLock";
import { useScrollProgress } from "../../motion/scroll";
import { pad2 } from "./kit";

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
