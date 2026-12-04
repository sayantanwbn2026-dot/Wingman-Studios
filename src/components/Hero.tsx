import { motion, useScroll, useTransform } from "framer-motion";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useContent } from "../cms/content";
import { srcSetFor } from "../cms/images";
import { scrollToSection, useReducedMotion } from "../hooks/useStudioUtils";
import { BrandWordmark, RollingText } from "./RollingText";
import { usePreloaded } from "../motion/stage";

export const Hero: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const { home, settings, ui } = useContent();
  const hero = home.hero;
  const HERO_SLIDES = hero.slides;
  const SLIDE_INTERVAL_MS = Math.max(1, Number(hero.interval) || 3) * 1000;
  const [currentIndex, setCurrentIndex] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  // The slide timer writes the bar width straight to the DOM. Holding it in
  // state re-rendered the whole hero 60x a second, stealing frames from scroll.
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

  // Hero media drifts down and settles as the page scrolls past it.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const mediaY = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  const totalSlides = Math.max(1, HERO_SLIDES.length);

  const setProgress = useCallback((pct: number) => {
    if (progressBarRef.current) {
      // A transform, not width: a width write forced a full layout every frame.
      progressBarRef.current.style.transform = `scaleX(${pct / 100})`;
    }
  }, []);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
    setProgress(0);
  }, [totalSlides, setProgress]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
    setProgress(0);
  }, [totalSlides, setProgress]);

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

  // 3-second interval + smooth progress bar
  useEffect(() => {
    if (reducedMotion) {
      setProgress(100);
      return;
    }
    if (!onScreen || !preloaded) return;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / SLIDE_INTERVAL_MS) * 100);
      setProgress(pct);

      if (elapsed >= SLIDE_INTERVAL_MS) {
        goToNext();
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [currentIndex, reducedMotion, onScreen, preloaded, goToNext, setProgress, SLIDE_INTERVAL_MS]);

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
      tabIndex={0}
      onKeyDown={onSectionKeyDown}
      className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-[#1C1B19] text-[#F5F3EF] outline-none"
    >
      {/* Media Sequence */}
      <motion.div
        className="parallax-layer absolute inset-0"
        style={reducedMotion ? undefined : { y: mediaY, scale: mediaScale }}
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === currentIndex;
          return (
            <div
              key={idx + slide.src}
              aria-hidden={!isActive}
              className="absolute inset-0 h-full w-full will-change-[opacity,transform]"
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
      </motion.div>

      {/* Subtle Bottom Vignette (never an opaque card) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[54%]"
        style={{
          background:
            "linear-gradient(to top, rgba(13, 13, 12, 0.52) 0%, rgba(13, 13, 12, 0.16) 52%, rgba(13, 13, 12, 0) 100%)",
        }}
      />

      {/* Pointer Prev / Next Click Regions */}
      <div className="absolute inset-0 z-[4] grid grid-cols-2">
        <button
          type="button"
          onClick={goToPrev}
          data-cursor-label={ui.cursor.prev}
          aria-label={hero.prevLabel}
          className="h-full w-full cursor-pointer bg-transparent focus-visible:outline-none"
        />
        <button
          type="button"
          onClick={goToNext}
          data-cursor-label={ui.cursor.next}
          aria-label={hero.nextLabel}
          className="h-full w-full cursor-pointer bg-transparent focus-visible:outline-none"
        />
      </div>

      {/* Lower Cover Content, Brand Treatment & Discreet Slideshow Bar */}
      <motion.div
        style={reducedMotion ? undefined : { y: contentY, opacity: contentOpacity }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] flex flex-col gap-4 min-[810px]:gap-5 editorial-gutter pb-4 min-[810px]:pb-5"
      >
        {/* Small Informational Labels Row */}
        <div className="grid grid-cols-2 min-[810px]:grid-cols-12 items-center gap-y-1.5 gap-x-3">
          <p className="type-micro min-[810px]:col-span-4 text-[#F5F3EF]">{hero.tags[0] ?? ""}</p>
          <p className="type-micro text-right min-[810px]:text-left min-[810px]:col-span-3 text-[#F5F3EF]">{hero.tags[1] ?? ""}</p>
          <p className="type-micro min-[810px]:col-span-3 text-[#F5F3EF]">{hero.tags[2] ?? ""}</p>

          <div className="min-[810px]:col-span-2 flex items-center justify-end">
            <button
              type="button"
              onClick={() => scrollToSection("statement", reducedMotion)}
              className="pointer-events-auto type-micro -my-1.5 inline-flex min-h-[44px] cursor-pointer items-center text-[#F5F3EF]"
            >
              <RollingText>{hero.scrollLabel}</RollingText>
            </button>
          </div>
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
                className="h-full w-full origin-left bg-[#F5F3EF]"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={goToPrev}
              aria-label={hero.prevLabel}
              className="type-micro min-h-[40px] min-w-[40px] cursor-pointer px-1 text-[#F5F3EF]/75 hover:text-[#F5F3EF] transition-colors"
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
              className="type-micro min-h-[40px] min-w-[40px] cursor-pointer px-1 text-[#F5F3EF]/75 hover:text-[#F5F3EF] transition-colors"
            >
              {hero.nextLabel}
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
