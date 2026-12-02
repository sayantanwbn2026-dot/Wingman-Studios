import { motion, useReducedMotion as useFramerReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";
import { MARQUEE_IMAGES } from "../data/studioData";
import { useReducedMotion } from "../hooks/useStudioUtils";

export const MovingImageStrip: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLDivElement | null>(null);

  const offsetRef = useRef(0);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);

  const [dragging, setDragging] = useState(false);

  // Scroll-linked drift: the strip eases upward and untilts slightly as it passes.
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const framerReduced = useFramerReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 42,
    mass: 0.35,
    restDelta: 0.001,
  });
  const driftY = useTransform(smooth, [0, 1], [44, -44]);
  const tilt = useTransform(smooth, [0, 1], [-5.6, -2.4]);

  // Pause the marquee loop while the strip is off screen: an always-on rAF
  // competes with scroll-linked transforms everywhere else on the page.
  const inViewRef = useRef(true);
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let rafId = 0;

    const normalizeOffset = (val: number, setWidth: number) => {
      if (setWidth <= 0) return val;
      let next = val % setWidth;
      if (next > 0) next -= setWidth;
      return next;
    };

    const step = () => {
      const setWidth = firstSetRef.current?.offsetWidth ?? 0;

      if (
        !reducedMotion &&
        inViewRef.current &&
        !isHoveredRef.current &&
        !isDraggingRef.current &&
        setWidth > 0
      ) {
        offsetRef.current = normalizeOffset(offsetRef.current - 0.45, setWidth);
      }

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    setDragging(true);
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const setWidth = firstSetRef.current?.offsetWidth ?? 0;
    const dx = e.clientX - dragStartXRef.current;
    let next = dragStartOffsetRef.current + dx;
    if (setWidth > 0) {
      next = next % setWidth;
      if (next > 0) next -= setWidth;
    }
    offsetRef.current = next;
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
    }
  };

  const endDrag = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setDragging(false);
  };

  return (
    <div
      id="moving-strip"
      ref={sectionRef}
      aria-hidden="true"
      className="section-py relative w-full overflow-x-clip overflow-y-visible bg-[#F5F3EF] select-none"
    >
      {/* Tilted atmospheric wrapper extending beyond viewport edges */}
      <motion.div
        className="parallax-layer"
        style={
          framerReduced ? undefined : { y: driftY, rotate: tilt, transformOrigin: "center center" }
        }
      >
      <div
        data-cursor-label={dragging ? "Dragging" : "Drag"}
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={`relative -mx-16 py-4 ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{
          transform: framerReduced ? "rotate(-4deg)" : undefined,
          transformOrigin: "center center",
          touchAction: "pan-y",
        }}
      >
        <div
          ref={trackRef}
          className="flex w-max items-center will-change-transform"
        >
          {/* Set A */}
          <div
            ref={firstSetRef}
            className="flex shrink-0 items-center gap-[12px] pr-[12px]"
          >
            {MARQUEE_IMAGES.map((item) => (
              <div
                key={`a-${item.id}`}
                className="w-[172px] min-[810px]:w-[228px] min-[1200px]:w-[268px] aspect-[3/4] shrink-0 overflow-hidden bg-[#ECE9E3]"
              >
                <img
                  src={item.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover pointer-events-none"
                />
              </div>
            ))}
          </div>

          {/* Set B (seamless loop continuation) */}
          <div className="flex shrink-0 items-center gap-[12px] pr-[12px]">
            {MARQUEE_IMAGES.map((item) => (
              <div
                key={`b-${item.id}`}
                className="w-[172px] min-[810px]:w-[228px] min-[1200px]:w-[268px] aspect-[3/4] shrink-0 overflow-hidden bg-[#ECE9E3]"
              >
                <img
                  src={item.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover pointer-events-none"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      </motion.div>
    </div>
  );
};
