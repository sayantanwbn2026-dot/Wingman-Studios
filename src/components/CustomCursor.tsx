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

    const updateLabelFromTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        setLabel("");
        return;
      }
      const labelled = target.closest("[data-cursor-label]");
      if (labelled) {
        setLabel(labelled.getAttribute("data-cursor-label") || "");
      } else {
        setLabel("");
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        setActive(false);
        return;
      }
      targetPos.current.x = e.clientX;
      targetPos.current.y = e.clientY;
      if (!active) {
        currentPos.current.x = e.clientX;
        currentPos.current.y = e.clientY;
        setActive(true);
      }
      updateLabelFromTarget(e.target);
    };

    const onPointerLeave = () => {
      setActive(false);
    };

    const onCustomUpdate = () => {
      const el = document.elementFromPoint(
        targetPos.current.x,
        targetPos.current.y
      );
      updateLabelFromTarget(el);
    };

    const tick = () => {
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * 0.28;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * 0.28;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("cursor-label-refresh", onCustomUpdate);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("cursor-label-refresh", onCustomUpdate);
      window.cancelAnimationFrame(rafId);
    };
  }, [finePointer, reducedMotion, active]);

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
