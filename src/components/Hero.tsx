import React, { useCallback, useEffect, useRef, useState } from "react";
import { useContent } from "../cms/content";
import { srcSetFor } from "../cms/images";
import { scrollToSection, useReducedMotion } from "../hooks/useStudioUtils";
import { BrandWordmark, RollingText } from "./RollingText";
import { useSwipe } from "../hooks/useSwipe";
import { ScrubLayer } from "../motion/primitives";
import { usePreloaded } from "../motion/stage";
import { useTimerBar } from "../motion/useTimerBar";

/* The hero moves only on its way out: from filling the screen to gone. */
const LEAVING = ["start start", "end start"] as const;

export const Hero: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const { home, settings, ui } = useContent();
  const hero = home.hero;
  const HERO_SLIDES = hero.slides;
  const SLIDE_INTERVAL_MS = Math.max(1, Number(hero.interval) || 3) * 1000;
  const [currentIndex, setCurrentIndex] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  // The slide timer is a browser animation on this bar (see useTimerBar): it
  // costs the page nothing while it runs.
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  // Off screen (or in a background tab) the slideshow, its timer and the video
  // all stop, so the hero costs nothing while the visitor reads further down.
  const [onScreen, setOnScreen] = useState(true);
  // The first slide gets its full time once the opening preloader lifts.
  const preloaded = usePreloaded();

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    let intersecting = true;
    const sync = () => setOnScreen(intersecting && !document.hidden);
    const io = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      sync();
    });
    io.observe(node);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const totalSlides = Math.max(1, HERO_SLIDES.length);
  const [round, setRound] = useState(0);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
    setRound((r) => r + 1);
  }, [totalSlides]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
    setRound((r) => r + 1);
  }, [totalSlides]);

  // Sync active video playback cleanly
  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === currentIndex && !reducedMotion && onScreen) {
        vid.play().catch(() => {
          // Autoplay fallback handled by poster image
        });
      } else {
        vid.pause();
      }
    });
  }, [currentIndex, reducedMotion, onScreen]);

  // Each slide's video starts from its first frame when it comes up.
  useEffect(() => {
    const vid = videoRefs.current[currentIndex];
    if (vid) vid.currentTime = 0;
  }, [currentIndex]);

  // Time on each slide, shown by the hairline in the corner.
  useTimerBar(progressBarRef, SLIDE_INTERVAL_MS, !reducedMotion && onScreen && preloaded, round, goToNext);

  const swipe = useSwipe((dir) => (dir > 0 ? goToNext() : goToPrev()));

  const onSectionKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goToNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToPrev();
    }
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={hero.heading}
      // Arrow keys work from the Prev / Next controls inside; the section
      // itself isn't a tab stop (it had no visible focus).
      onKeyDown={onSectionKeyDown}
      {...swipe}
      className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-[#1C1B19] text-[#F5F3EF] outline-none"
    >
      {/* Media Sequence */}
      <ScrubLayer
        target={sectionRef}
        offset={LEAVING}
        spring={false}
        y={[0, 16]}
        unit="%"
        scale={[1, 1.12]}
        className="parallax-layer absolute inset-0"
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === currentIndex;
          // Only the slide on screen and the one after it hold a layer.
          const upNext = idx === (currentIndex + 1) % totalSlides;
          return (
            <div
              key={idx + slide.src}
              aria-hidden={!isActive}
              className={`absolute inset-0 h-full w-full ${onScreen && (isActive || upNext) ? "will-change-[opacity,transform]" : ""}`}
              style={{
                opacity: isActive ? 1 : 0,
                transform:
                  isActive || reducedMotion ? "scale(1)" : "scale(1.03)",
                transition: reducedMotion
                  ? "opacity 200ms linear"
                  : "opacity 1200ms cubic-bezier(0.65, 0, 0.35, 1), transform 1800ms cubic-bezier(0.22, 1, 0.36, 1)",
                zIndex: isActive ? 2 : 1,
              }}
            >
              {slide.type === "image" ? (
                <img
                  src={slide.src}
                  srcSet={srcSetFor(slide.src)}
                  sizes="100vw"
                  alt={slide.alt}
                  loading={idx === 0 ? "eager" : "lazy"}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                  data-critical={idx === 0 ? "" : undefined}
                  decoding="async"
                  draggable={false}
                  className="h-full w-full select-none object-cover"
                />
              ) : (
                <video
                  ref={(el) => {
                    videoRefs.current[idx] = el;
                  }}
                  src={slide.src}
                  poster={slide.poster}
                  data-critical={idx === 0 ? "" : undefined}
                  muted
                  playsInline
                  loop
                  preload="metadata"
                  aria-label={slide.alt}
                  className="h-full w-full select-none object-cover"
                />
              )}
            </div>
          );
        })}
      </ScrubLayer>

      {/* Shade under the words, never an opaque card. The small type is 4.5:1 or
          better on a near-white photograph, so any picture set in the CMS holds.
          Its height follows the words, not the window: the wordmark grows with
          the width, and the line above it has to stay in the deep half. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[calc(200px+25vw)] max-h-full"
        style={{
          background:
            "linear-gradient(to top, rgba(13, 13, 12, 0.7) 0%, rgba(13, 13, 12, 0.62) 26%, rgba(13, 13, 12, 0.585) 53%, rgba(13, 13, 12, 0.37) 67%, rgba(13, 13, 12, 0.15) 82%, rgba(13, 13, 12, 0.04) 93%, rgba(13, 13, 12, 0) 100%)",
        }}
      />

      {/* The same behind the header. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-[150px]"
        style={{
          background:
            "linear-gradient(to bottom, rgba(13, 13, 12, 0.62) 0%, rgba(13, 13, 12, 0.55) 30%, rgba(13, 13, 12, 0.36) 48%, rgba(13, 13, 12, 0.14) 70%, rgba(13, 13, 12, 0.04) 87%, rgba(13, 13, 12, 0) 100%)",
        }}
      />

      {/* Pointer Prev / Next Click Regions — for the mouse only; keyboard and
          screen-reader users have the visible Prev / Next below. */}
      <div aria-hidden="true" className="absolute inset-0 z-[4] grid grid-cols-2">
        <button
          type="button"
          tabIndex={-1}
          onClick={goToPrev}
          data-cursor-label={ui.cursor.prev}
          aria-label={hero.prevLabel}
          className="h-full w-full cursor-pointer bg-transparent focus-visible:outline-none"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={goToNext}
          data-cursor-label={ui.cursor.next}
          aria-label={hero.nextLabel}
          className="h-full w-full cursor-pointer bg-transparent focus-visible:outline-none"
        />
      </div>

      {/* Lower Cover Content, Brand Treatment & Discreet Slideshow Bar */}
      <ScrubLayer
        target={sectionRef}
        offset={LEAVING}
        spring={false}
        y={[0, 60]}
        opacity={[1, 0]}
        at={[0.24, 1]}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] flex flex-col gap-4 min-[810px]:gap-5 editorial-gutter pb-4 min-[810px]:pb-5"
      >
        {/* One line of words, and the way down */}
        <div className="flex items-center justify-between gap-4">
          <p className="type-micro text-[#F5F3EF]">{hero.tags[0] ?? ""}</p>
          <button
            type="button"
            onClick={() => scrollToSection("statement", reducedMotion)}
            className="pointer-events-auto type-micro -my-1.5 inline-flex min-h-[44px] cursor-pointer items-center text-[#F5F3EF]"
          >
            <RollingText>{hero.scrollLabel}</RollingText>
          </button>
        </div>

        {/* Lower-left Wingman Studio brand treatment */}
        <div className="w-full">
          <h1 className="sr-only">{hero.heading}</h1>
          <BrandWordmark
            text={settings.wordmark}
            fit
            immediate
            className="text-[#F5F3EF]"
          />
        </div>

        {/* Discreet Slideshow Counter, Progress Feedback & Accessible Controls */}
        <div className="pointer-events-auto flex items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-3">
            <span
              aria-live="polite"
              className="type-micro tabular-nums text-[#F5F3EF]"
            >
              {String(currentIndex + 1).padStart(2, "0")} /{" "}
              {String(totalSlides).padStart(2, "0")}
            </span>

            <div className="h-[1px] w-16 min-[810px]:w-24 bg-[#F5F3EF]/28 overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left bg-[#8E9A8B]"
                style={{ transform: reducedMotion ? undefined : "scaleX(0)" }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={goToPrev}
              aria-label={hero.prevLabel}
              className="type-micro min-h-[40px] min-w-[40px] cursor-pointer px-1 text-[#F5F3EF]/88 hover:text-[#F5F3EF] transition-colors"
            >
              {hero.prevLabel}
            </button>
            <span aria-hidden="true" className="type-micro text-[#F5F3EF]/35">
              /
            </span>
            <button
              type="button"
              onClick={goToNext}
              aria-label={hero.nextLabel}
              className="type-micro min-h-[40px] min-w-[40px] cursor-pointer px-1 text-[#F5F3EF]/88 hover:text-[#F5F3EF] transition-colors"
            >
              {hero.nextLabel}
            </button>
          </div>
        </div>
      </ScrubLayer>
    </section>
  );
};
