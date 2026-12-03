import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../hooks/useStudioUtils";

export const CustomCursor: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);
  const [active, setActive] = useState(false);
  const [label, setLabel] = useState<string>("");

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const targetPos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    setFinePointer(mq.matches);
    const handler = (e: MediaQueryListEvent) => setFinePointer(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (!finePointer || reducedMotion) return;

    let rafId = 0;
    let shown = false;
    let lastLabel = "";

    const setLabelIfChanged = (next: string) => {
      if (next === lastLabel) return;
      lastLabel = next;
      setLabel(next);
    };

    const updateLabelFromTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        setLabelIfChanged("");
        return;
      }
      const labelled = target.closest("[data-cursor-label]");
      setLabelIfChanged(labelled ? labelled.getAttribute("data-cursor-label") || "" : "");
    };

    // The follow loop only runs while the dot is still catching up with the
    // pointer; once it lands it sleeps until the pointer moves again.
    const tick = () => {
      const cur = currentPos.current;
      const tgt = targetPos.current;
      cur.x += (tgt.x - cur.x) * 0.28;
      cur.y += (tgt.y - cur.y) * 0.28;
      const settled = Math.abs(tgt.x - cur.x) < 0.1 && Math.abs(tgt.y - cur.y) < 0.1;
      if (settled) {
        cur.x = tgt.x;
        cur.y = tgt.y;
      }
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;
      }
      rafId = settled ? 0 : window.requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        if (shown) {
          shown = false;
          setActive(false);
        }
        return;
      }
      targetPos.current.x = e.clientX;
      targetPos.current.y = e.clientY;
      if (!shown) {
        shown = true;
        currentPos.current.x = e.clientX;
        currentPos.current.y = e.clientY;
        setActive(true);
      }
      updateLabelFromTarget(e.target);
      wake();
    };

    const onPointerLeave = () => {
      shown = false;
      setActive(false);
    };

    const onCustomUpdate = () => {
      const el = document.elementFromPoint(
        targetPos.current.x,
        targetPos.current.y
      );
      updateLabelFromTarget(el);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("cursor-label-refresh", onCustomUpdate);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("cursor-label-refresh", onCustomUpdate);
      window.cancelAnimationFrame(rafId);
    };
  }, [finePointer, reducedMotion]);

  if (!finePointer || reducedMotion) return null;

  const hasLabel = Boolean(label);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9500] will-change-transform"
      style={{
        opacity: active ? 1 : 0,
        mixBlendMode: hasLabel ? "normal" : "difference",
        transition: "opacity 180ms linear",
      }}
    >
      {hasLabel ? (
        <div
          className="type-micro -translate-y-1/2 translate-x-3 whitespace-nowrap bg-[#1C1B19] px-2.5 py-1 text-[#F5F3EF] transition-transform duration-200"
          style={{ letterSpacing: "0.05em" }}
        >
          {label}
        </div>
      ) : (
        <div className="h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F5F3EF] transition-transform duration-200" />
      )}
    </div>
  );
};
