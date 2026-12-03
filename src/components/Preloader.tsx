import React, { useEffect, useState } from "react";
import { useContent } from "../cms/content";
import { useReducedMotion } from "../hooks/useStudioUtils";

interface PreloaderProps {
  onComplete?: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const reducedMotion = useReducedMotion();
  const { ui } = useContent();
  const PRELOADER_FRAMES = ui.preloader.frames;
  const [shouldRender, setShouldRender] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return false;
    }
    try {
      return sessionStorage.getItem("wingman_preloader_seen") !== "1";
    } catch {
      return false;
    }
  });

  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!shouldRender || reducedMotion) {
      setShouldRender(false);
      onComplete?.();
      return;
    }

    try {
      sessionStorage.setItem("wingman_preloader_seen", "1");
    } catch {
      // ignore storage errors
    }

    const totalDuration = 920;
    const start = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / totalDuration) * 100));
      setProgress(pct);

      if (elapsed < totalDuration) {
        raf = window.requestAnimationFrame(step);
      } else {
        setExiting(true);
        window.setTimeout(() => {
          setShouldRender(false);
          onComplete?.();
        }, 540);
      }
    };

    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [shouldRender, reducedMotion, onComplete]);

  if (!shouldRender || PRELOADER_FRAMES.length === 0) return null;

  // Clamp into range and survive a non-finite progress value: an out-of-range
  // index here threw during render and took the whole page down with it.
  const rawIndex = Math.floor((progress / 100) * PRELOADER_FRAMES.length);
  const activeFrameIndex = Number.isFinite(rawIndex)
    ? Math.max(0, Math.min(PRELOADER_FRAMES.length - 1, rawIndex))
    : 0;
  const activeFrame = PRELOADER_FRAMES[activeFrameIndex] ?? PRELOADER_FRAMES[0];

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[9200] flex flex-col justify-between bg-[#0D0D0C] text-[#F5F3EF] editorial-gutter py-5"
      style={{
        clipPath: exiting ? "inset(0 0 100% 0)" : "inset(0 0 0% 0)",
        transition: "clip-path 700ms cubic-bezier(0.65, 0, 0.35, 1)",
      }}
    >
      <div className="flex items-center justify-between">
        <span className="type-micro text-[#F5F3EF]">
          {ui.preloader.title}
        </span>
        <span className="type-micro tabular-nums text-[#A9A59D]">
          {String(progress).padStart(2, "0")}%
        </span>
      </div>

      <div className="mx-auto my-auto w-[148px] min-[810px]:w-[184px] aspect-[3/4] overflow-hidden bg-[#1C1B19]">
        <img
          src={activeFrame.src}
          alt=""
          className="h-full w-full object-cover transition-opacity duration-150"
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="type-micro text-[#8A867E]">{ui.preloader.corner}</span>
        <div className="h-[1px] w-24 bg-[#1C1B19] overflow-hidden">
          <div
            className="h-full bg-[#F5F3EF] transition-all duration-100 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
