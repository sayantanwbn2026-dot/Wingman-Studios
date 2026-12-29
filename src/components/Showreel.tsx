import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/ui/magnetic";
import { useHoldLock } from "../hooks/useHoldLock";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { Reveal, ScrubLayer } from "../motion/primitives";
import { useContent } from "../cms/content";
import { paren } from "../cms/text";

/* Fullscreen with vendor fallbacks. iPhone Safari can't fullscreen an
   element, only a <video> (its native player), so that's the last resort. */
type FsDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type FsVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void; webkitSupportsFullscreen?: boolean };
const fsElement = () => {
  const d = document as FsDoc;
  return d.fullscreenElement ?? d.webkitFullscreenElement ?? null;
};

/* Phones and anything under 1200px get the lighter (720p) file. */
const wantsLight = () =>
  typeof window !== "undefined" && window.matchMedia("(max-width: 1199px), (pointer: coarse)").matches;

const OPENING = ["start end", "start 0.3"] as const;
const OPENING_SPRING = { stiffness: 220, damping: 40, mass: 0.4 };

/* Showreel: the 15-second "One Line." reel, between the selected works and the
   archive link. The frame opens from a narrow slot as it scrolls in; the video
   only plays while it's on screen, muted until the visitor asks for sound. */
export const Showreel: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const frameRef = useRef<HTMLDivElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  /* Sound is on by default. Browsers refuse to start a video with sound
     until the visitor has clicked, tapped or pressed a key on the page; if
     that happens the reel starts muted and the sound comes on with their
     first interaction — unless they've muted it themselves. */
  const sr = useContent().home.showreel;
  const [muted, setMuted] = useState(!sr.soundOn);
  const wantSound = useRef(Boolean(sr.soundOn));
  const autoMuted = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const arrivedRef = useRef(false);
  const [isFull, setIsFull] = useState(false);
  const [light] = useState(wantsLight);
  const reel = light
    ? { src: sr.srcMobile || sr.src, poster: sr.posterMobile || sr.poster }
    : { src: sr.src || sr.srcMobile, poster: sr.poster || sr.posterMobile };
  /* The file is only requested once the frame is close to the screen, so it
     never competes with the page's first load. */
  const [near, setNear] = useState(false);

  /* The page pauses here, so the reel is seen rather than scrolled past, and
     the next scroll carries on. Only where there's a wheel to scroll with: on
     a phone a lock fights the thumb. */
  const wide = useMediaQuery("(min-width: 810px)");
  const fine = useMediaQuery("(pointer: fine)");
  const held = useHoldLock(frameRef, sr.hold !== false && wide && fine && !reducedMotion && !isFull);

  /* The frame opens from a narrow slot as it scrolls in. Two paper-coloured
     side panels slide away (transforms only) instead of animating a
     clip-path on the video, which forced a repaint of every frame. */
  const opening = { target: slotRef, offset: OPENING, spring: OPENING_SPRING };

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || near) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "900px 0px" }
    );
    io.observe(frame);
    return () => io.disconnect();
  }, [near]);

  /* Play only while visible (and not paused by the visitor). */
  useEffect(() => {
    const video = videoRef.current;
    const frame = frameRef.current;
    if (!video || !frame || !near) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused && !reducedMotion) {
          /* first arrival starts from the hook, not mid-loop */
          if (!arrivedRef.current) {
            arrivedRef.current = true;
            video.currentTime = 0;
          }
          startPlay(video);
        } else {
          video.pause();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(frame);
    return () => io.disconnect();
  }, [userPaused, reducedMotion, near]);

  /* Try with sound; if the browser says no, play muted and wait for the
     first interaction to bring the sound in. */
  const startPlay = useCallback((v: HTMLVideoElement) => {
    v.muted = !wantSound.current;
    v.play().catch(() => {
      if (v.muted) return;
      v.muted = true;
      autoMuted.current = true;
      setMuted(true);
      v.play().catch(() => undefined);
    });
  }, []);

  useEffect(() => {
    const unmute = () => {
      const v = videoRef.current;
      if (!autoMuted.current || !wantSound.current || !v) return;
      autoMuted.current = false;
      v.muted = false;
      setMuted(false);
    };
    const opts = { capture: true, passive: true } as const;
    window.addEventListener("pointerdown", unmute, opts);
    window.addEventListener("keydown", unmute, opts);
    window.addEventListener("touchend", unmute, opts);
    return () => {
      window.removeEventListener("pointerdown", unmute, opts);
      window.removeEventListener("keydown", unmute, opts);
      window.removeEventListener("touchend", unmute, opts);
    };
  }, []);

  /* The progress hairline is a browser animation as long as the video, set to
     the video's clock whenever that starts, stops or jumps, so it runs in step
     without any script per frame. */
  useEffect(() => {
    const v = videoRef.current;
    const bar = barRef.current;
    if (!v || !bar || !near) return;
    let line: Animation | null = null;
    const sync = () => {
      if (!Number.isFinite(v.duration) || v.duration <= 0) return;
      line ??= bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
        duration: v.duration * 1000,
        iterations: Infinity,
      });
      line.currentTime = v.currentTime * 1000;
      if (v.paused || v.readyState < 3) line.pause();
      else line.play();
    };
    const events = ["loadedmetadata", "playing", "pause", "waiting", "seeked"] as const;
    events.forEach((e) => v.addEventListener(e, sync));
    sync();
    return () => {
      events.forEach((e) => v.removeEventListener(e, sync));
      line?.cancel();
    };
  }, [near, reel.src]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      setUserPaused(false);
      startPlay(v);
    } else {
      setUserPaused(true);
      v.pause();
    }
  }, [startPlay]);

  const toggleSound = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    autoMuted.current = false;
    v.muted = !v.muted;
    wantSound.current = !v.muted;
    setMuted(v.muted);
    if (!v.muted && v.paused) {
      setUserPaused(false);
      v.play().catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    const sync = () => setIsFull(fsElement() === frameRef.current && frameRef.current !== null);
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);

  const toggleFull = useCallback(() => {
    const frame = frameRef.current as FsEl | null;
    const v = videoRef.current as FsVideo | null;
    if (!frame || !v) return;
    if (fsElement()) {
      const d = document as FsDoc;
      if (d.exitFullscreen) d.exitFullscreen().catch(() => undefined);
      else d.webkitExitFullscreen?.();
      return;
    }
    /* Going fullscreen is a request to watch, so make sure it's playing. */
    setUserPaused(false);
    v.play().catch(() => undefined);
    if (frame.requestFullscreen) frame.requestFullscreen({ navigationUI: "hide" }).catch(() => v.webkitEnterFullscreen?.());
    else if (frame.webkitRequestFullscreen) frame.webkitRequestFullscreen();
    else v.webkitEnterFullscreen?.();
  }, []);

  return (
    <section id="showreel" aria-labelledby="showreel-heading" className="section-py w-full bg-[#F5F3EF]">
      <div className="editorial-gutter grid grid-cols-1 gap-8 pb-10 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-14">
        <Reveal className="min-[810px]:col-span-4 flex flex-col gap-3">
          <p className="type-micro text-[#52694F]">{paren(sr.label)}</p>
        </Reveal>
        <Reveal delay={0.06} className="min-[810px]:col-span-8">
          <h2 id="showreel-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
            {sr.title}{" "}
            <span className="text-[#6E6B64]">{sr.muted}</span>
          </h2>
        </Reveal>
      </div>

      <div className="editorial-gutter flex justify-center">
        <div
          ref={slotRef}
          /* fit the viewport: as wide as the gutter allows, but never taller than the screen */
          className="relative"
          style={{ width: "min(100%, calc((100svh - 2 * var(--fit-pad, 40px)) * 16 / 9))" }}
        >
        {/* Opening curtains: in front of the frame, not on it, so its edge
            never shows past them while it grows. */}
        {!reducedMotion && !isFull ? (
          <>
            <ScrubLayer {...opening} scaleX={[1, 0]} aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-px z-10 w-[10%] origin-left bg-[#F5F3EF]" />
            <ScrubLayer {...opening} scaleX={[1, 0]} aria-hidden="true" className="pointer-events-none absolute inset-y-0 -right-px z-10 w-[10%] origin-right bg-[#F5F3EF]" />
          </>
        ) : null}
        <ScrubLayer
          {...opening}
          layerRef={frameRef}
          scale={[0.97, 1]}
          className="parallax-layer group relative aspect-[16/9] w-full overflow-hidden bg-[#1C1B19]"
        >
          <video
            ref={videoRef}
            src={near ? reel.src : undefined}
            poster={reel.poster}
            loop
            playsInline
            disablePictureInPicture
            preload={near ? "auto" : "none"}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onClick={togglePlay}
            onDoubleClick={toggleFull}
            data-cursor-label={playing ? "Pause" : "Play"}
            aria-label={sr.videoLabel}
            className={`absolute inset-0 h-full w-full cursor-pointer ${isFull ? "object-contain" : "object-cover"}`}
          />

          {/* Controls */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-2.5 min-[810px]:p-6">
            <Magnetic strength={0.25} className="pointer-events-auto">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? "Pause showreel" : "Play showreel"}
                className="grid h-11 w-11 cursor-pointer place-items-center bg-[#1C1B19] text-[#F5F3EF] transition-colors duration-300 hover:bg-[#8E9A8B] hover:text-[#1C1B19]"
              >
                {playing ? <Pause className="h-4 w-4" strokeWidth={1.5} /> : <Play className="h-4 w-4" strokeWidth={1.5} />}
              </button>
            </Magnetic>
            <div className="pointer-events-auto flex items-end gap-1.5 min-[810px]:gap-2">
            <Magnetic strength={0.25}>
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={!muted}
                aria-label={muted ? "Turn sound on" : "Turn sound off"}
                className="type-micro flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2.5 bg-[#1C1B19] px-3 min-[810px]:px-4 text-[#F5F3EF] transition-colors duration-300 hover:bg-[#8E9A8B] hover:text-[#1C1B19]"
              >
                {muted ? <VolumeX className="h-4 w-4" strokeWidth={1.5} /> : <Volume2 className="h-4 w-4" strokeWidth={1.5} />}
                <span className="hidden min-[810px]:inline">{muted ? sr.soundOnLabel : sr.soundOffLabel}</span>
              </button>
            </Magnetic>
            <Magnetic strength={0.25}>
              <button
                type="button"
                onClick={toggleFull}
                aria-pressed={isFull}
                aria-label={isFull ? "Exit full screen" : "Watch full screen"}
                title={isFull ? "Exit full screen (Esc)" : "Full screen"}
                className="grid h-11 w-11 cursor-pointer place-items-center bg-[#1C1B19] text-[#F5F3EF] transition-colors duration-300 hover:bg-[#8E9A8B] hover:text-[#1C1B19]"
              >
                {isFull ? <Minimize className="h-4 w-4" strokeWidth={1.5} /> : <Maximize className="h-4 w-4" strokeWidth={1.5} />}
              </button>
            </Magnetic>
            </div>
          </div>

          {/* While the page is paused on the reel */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 flex justify-center p-6 transition-opacity duration-500"
            style={{ opacity: held ? 1 : 0 }}
          >
            <span className="type-micro bg-[#1C1B19]/70 px-3 py-2 text-[#F5F3EF] backdrop-blur-[2px]">{sr.holdHint}</span>
          </div>

          {/* Progress hairline */}
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F5F3EF]/15">
            <div ref={barRef} className="h-full w-full origin-left bg-[#F5F3EF]" style={{ transform: "scaleX(0)" }} />
          </div>
        </ScrubLayer>
        </div>
      </div>
    </section>
  );
};
