import { motion, useReducedMotion as useFramerReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";
import { useContent } from "../cms/content";
import { useReducedMotion } from "../hooks/useStudioUtils";

export const MovingImageStrip: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const { home, ui } = useContent();
  const MARQUEE_IMAGES = home.strip.items;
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

  // The loop only runs while the strip is on screen, and the set width is
  // cached from a ResizeObserver: reading offsetWidth every frame forced a
  // layout per frame for the whole page.
  const setWidthRef = useRef(0);
  const inViewRef = useRef(false);
  const startLoopRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    const set = firstSetRef.current;
    if (!set) return;
    const ro = new ResizeObserver(() => {
      setWidthRef.current = set.offsetWidth;
    });
    ro.observe(set);
    setWidthRef.current = set.offsetWidth;
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let rafId = 0;

    const write = () => {
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
      }
    };

    const step = () => {
      rafId = 0;
      if (!inViewRef.current || reducedMotion) return;
      const setWidth = setWidthRef.current;
      if (!isHoveredRef.current && !isDraggingRef.current && setWidth > 0) {
        let next = (offsetRef.current - 0.45) % setWidth;
        if (next > 0) next -= setWidth;
        offsetRef.current = next;
        write();
      }
      rafId = window.requestAnimationFrame(step);
    };

    startLoopRef.current = () => {
      if (!rafId && inViewRef.current && !reducedMotion) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const node = sectionRef.current;
    const io = node
      ? new IntersectionObserver(
          ([entry]) => {
            inViewRef.current = entry.isIntersecting;
            startLoopRef.current();
          },
          { rootMargin: "200px 0px" }
        )
      : null;
    if (node && io) io.observe(node);
    write();

    return () => {
      io?.disconnect();
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      startLoopRef.current = () => undefined;
    };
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
    const setWidth = setWidthRef.current;
    const dx = e.clientX - dragStartXRef.current;
    let next = dragStartOffsetRef.current + dx;
    if (setWidth > 0) {
      next = next % setWidth;
      if (next > 0) next -= setWidth;
    }
    offsetRef.current = next;
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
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
        data-cursor-label={dragging ? ui.cursor.dragging : ui.cursor.drag}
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
            {MARQUEE_IMAGES.map((item, i) => (
              <div
                key={`a-${i}`}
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
            {MARQUEE_IMAGES.map((item, i) => (
              <div
                key={`b-${i}`}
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
