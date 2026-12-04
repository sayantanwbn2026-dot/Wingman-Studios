import React from "react";
import { COVER_MS, REVEAL_MS, useTransitionState } from "../router";
import { routeMeta } from "../routes";
import { useContent } from "../cms/content";
import { WingMark } from "./WingMark";
import { paren } from "../cms/text";

/* The page curtain. It wipes up from the bottom to cover (the same direction
   and easing as the buttons' hover fill), names where you're going, then
   lifts off the top like the preloader does — so a page change reads as one
   continuous gesture rather than a reload. */
export const PageTransition: React.FC = () => {
  const { phase, to } = useTransitionState();
  const content = useContent();
  const dest = routeMeta(to, content);

  const clipPath =
    phase === "cover"
      ? "inset(0% 0 0 0)"
      : phase === "reveal"
      ? "inset(0 0 100% 0)"
      : "inset(100% 0 0 0)";

  const transition =
    phase === "cover"
      ? `clip-path ${COVER_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`
      : phase === "reveal"
      ? `clip-path ${REVEAL_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`
      : "none";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9300] flex flex-col justify-between bg-[#0D0D0C] py-5 text-[#F5F3EF] editorial-gutter"
      style={{
        clipPath,
        transition,
        visibility: phase === "idle" ? "hidden" : "visible",
        // Only blocks clicks while covering; as it lifts, the page is live.
        pointerEvents: phase === "cover" ? "auto" : "none",
      }}
    >
      <div className="flex items-center justify-between">
        <span className="type-micro">{content.settings.wordmarkSmall}</span>
        <span className="type-micro text-[#A9A59D]">{content.ui.transition.corner}</span>
      </div>

      <div className="flex items-end justify-between gap-6">
        <div className="flex flex-col gap-4">
          <span className="type-micro tabular-nums text-[#8A867E]">{paren(dest.number)}</span>
          <span className="type-lead overflow-hidden">
            <span
              className="block"
              style={{
                transform: phase === "cover" ? "translate3d(0,0,0)" : "translate3d(0,105%,0)",
                transition:
                  phase === "cover" ? "transform 420ms cubic-bezier(0.22, 1, 0.36, 1) 60ms" : "none",
              }}
            >
              {dest.label}
            </span>
          </span>
        </div>
        <WingMark className="mb-2 w-[72px] text-[#8E9A8B] min-[810px]:w-[112px]" />
      </div>
    </div>
  );
};
