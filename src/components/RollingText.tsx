import React, { useLayoutEffect, useRef } from "react";
import { useInViewReveal, useReducedMotion } from "../hooks/useStudioUtils";
import { fontsReady } from "../motion/fonts";
import { usePreloaded } from "../motion/stage";

interface RollingTextProps {
  children: React.ReactNode;
  className?: string;
}

export const RollingText: React.FC<RollingTextProps> = ({
  children,
  className = "",
}) => {
  return (
    <span className={`elin-roll ${className}`}>
      <span className="elin-roll-a">{children}</span>
      <span className="elin-roll-b" aria-hidden="true">
        {children}
      </span>
    </span>
  );
};

interface BrandWordmarkProps {
  text?: string;
  className?: string;
  immediate?: boolean;
  /** Size the type so the word spans the full container width exactly. */
  fit?: boolean;
}

export const BrandWordmark: React.FC<BrandWordmarkProps> = ({
  text = "WINGMAN STUDIO",
  className = "",
  immediate = false,
  fit = false,
}) => {
  const { ref, visible } = useInViewReveal<HTMLDivElement>(0.15);
  const reducedMotion = useReducedMotion();
  // On the first visit the letters wait for the opening, then rise into
  // view through their mask as the screen parts.
  const opened = usePreloaded();
  const isShown = reducedMotion || ((immediate || visible) && opened);
  const lineRef = useRef<HTMLSpanElement | null>(null);

  // Fit: measure the line at its CSS size, then scale font-size so the
  // word lands edge to edge. Re-run on resize and once webfonts settle,
  // because Switzer is narrower than the fallback it swaps in for.
  useLayoutEffect(() => {
    if (!fit) return;
    const box = ref.current;
    const line = lineRef.current;
    if (!box || !line) return;

    const measure = () => {
      box.style.fontSize = "";
      const base = parseFloat(getComputedStyle(box).fontSize);
      const lineWidth = line.getBoundingClientRect().width;
      const boxWidth = box.clientWidth;
      if (!base || !lineWidth || !boxWidth) return;
      box.style.fontSize = `${(base * boxWidth) / lineWidth}px`;
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    void fontsReady().then(() => box.isConnected && measure());
    return () => ro.disconnect();
  }, [fit, text, ref]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={text}
      className={`type-giga select-none leading-[0.85] overflow-hidden py-[0.04em] ${className}`}
    >
      <span ref={lineRef} aria-hidden="true" className="inline-block whitespace-nowrap">
        {Array.from(text).map((char, idx) => (
          <span
            key={idx}
            className="char-reveal"
            style={{
              transitionDelay: reducedMotion ? "0ms" : `${idx * 28}ms`,
              transform: isShown ? "translateY(0%)" : "translateY(104%)",
            }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </span>
    </div>
  );
};
