import React, { useEffect, useRef, useState } from "react";
import { useContent } from "../cms/content";
import { srcSetFor } from "../cms/images";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { createMarquee, type Marquee } from "../motion/marquee";
import { PASSING, ScrubLayer } from "../motion/primitives";

/** The strip's own pace, px per second. */
const PACE = 27;

export const MovingImageStrip: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const { home, ui } = useContent();
  const MARQUEE_IMAGES = home.strip.items;
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLDivElement | null>(null);
  const loopRef = useRef<Marquee | null>(null);
  const seen = useRef(false);
  const held = useRef(false);
  const drag = useRef<{ x: number; t: number; v: number } | null>(null);
  const coast = useRef(0);
  const [dragging, setDragging] = useState(false);

  // The browser runs the strip (see motion/marquee), and only while it is on
  // screen. The page is asked for its width once, and again if that changes.
  useEffect(() => {
    const track = trackRef.current;
    const set = firstSetRef.current;
    const section = sectionRef.current;
    if (!track || !set || !section) return;
    const loop = createMarquee(track, PACE, -1);
    loopRef.current = loop;
    const sync = () => loop.play(seen.current && !held.current && !drag.current && !reducedMotion);
    const ro = new ResizeObserver(() => loop.measure(set.offsetWidth));
    ro.observe(set);
    const io = new IntersectionObserver(
      ([entry]) => {
        seen.current = entry.isIntersecting;
        sync();
      },
      { rootMargin: "160px 0px" }
    );
    io.observe(section);
    return () => {
      ro.disconnect();
      io.disconnect();
      window.clearInterval(coast.current);
      loop.stop();
      loopRef.current = null;
    };
  }, [reducedMotion]);

  const sync = () =>
    loopRef.current?.play(seen.current && !held.current && !drag.current && !reducedMotion);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    window.clearInterval(coast.current);
    loopRef.current?.pace(1);
    drag.current = { x: e.clientX, t: performance.now(), v: 0 };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    sync();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const now = performance.now();
    const dx = e.clientX - d.x;
    const v = (dx / Math.max(1, now - d.t)) * 1000;
    d.v += (v - d.v) * 0.4;
    d.x = e.clientX;
    d.t = now;
    loopRef.current?.push(dx);
  };

  // Let go mid-swipe and the strip carries on with it, easing back to its pace.
  const endDrag = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setDragging(false);
    const loop = loopRef.current;
    const thrown = performance.now() - d.t < 80 ? d.v : 0;
    let rate = reducedMotion ? 1 : Math.max(-60, Math.min(60, -thrown / PACE));
    sync();
    if (!loop || Math.abs(thrown) < 60 || reducedMotion) return;
    loop.pace(rate);
    coast.current = window.setInterval(() => {
      rate += (1 - rate) * 0.16;
      if (Math.abs(rate - 1) < 0.05) {
        rate = 1;
        window.clearInterval(coast.current);
      }
      loop.pace(rate);
    }, 50);
  };

  const set = (key: string) =>
    MARQUEE_IMAGES.map((item, i) => (
      <div
        key={`${key}-${i}`}
        className="w-[172px] min-[810px]:w-[228px] min-[1200px]:w-[268px] aspect-[3/4] shrink-0 overflow-hidden bg-[#ECE9E3]"
      >
        <img
          src={item.image}
          srcSet={srcSetFor(item.image)}
          // The photo is 16:9 in a 3:4 frame, so it is drawn 2.4× the frame's width.
          sizes="(min-width: 1200px) 640px, (min-width: 810px) 545px, 410px"
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover pointer-events-none"
        />
      </div>
    ));

  return (
    <div
      id="moving-strip"
      ref={sectionRef}
      aria-hidden="true"
      className="section-py relative w-full overflow-x-clip overflow-y-visible bg-[#F5F3EF] select-none"
    >
      {/* Tilted wrapper, wider than the viewport. It eases upward and untilts
          slightly as it passes. */}
      <ScrubLayer
        target={sectionRef}
        offset={PASSING}
        y={[44, -44]}
        rotate={[-5.6, -2.4]}
        className="parallax-layer"
        style={{ transformOrigin: "center center" }}
      >
        <div
          data-cursor-label={dragging ? ui.cursor.dragging : ui.cursor.drag}
          onPointerEnter={(e) => {
            if (e.pointerType !== "mouse") return;
            held.current = true;
            sync();
          }}
          onPointerLeave={(e) => {
            if (e.pointerType !== "mouse") return;
            held.current = false;
            sync();
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={`relative -mx-16 py-4 ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
          style={{
            transform: reducedMotion ? "rotate(-4deg)" : undefined,
            transformOrigin: "center center",
            touchAction: "pan-y",
          }}
        >
          <div ref={trackRef} className="flex w-max items-center">
            <div ref={firstSetRef} className="flex shrink-0 items-center gap-[12px] pr-[12px]">
              {set("a")}
            </div>
            {/* The same set again, so the loop has no seam. */}
            <div className="flex shrink-0 items-center gap-[12px] pr-[12px]">{set("b")}</div>
          </div>
        </div>
      </ScrubLayer>
    </div>
  );
};
