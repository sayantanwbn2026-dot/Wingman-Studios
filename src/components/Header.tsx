import React, { useEffect, useRef, useState } from "react";
import {
  scrollToSection,
  useStudioTime,
  useReducedMotion,
} from "../hooks/useStudioUtils";
import { RollingText } from "./RollingText";

interface HeaderProps {
  menuOpen: boolean;
  onOpenMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ menuOpen, onOpenMenu }) => {
  const studioTime = useStudioTime(true);
  const reducedMotion = useReducedMotion();
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;

      if (currentY < 80) {
        setHidden(false);
      } else if (delta > 8) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const translateStyle: React.CSSProperties = {
    transform: hidden && !menuOpen ? "translate3d(0, -100%, 0)" : "translate3d(0, 0, 0)",
    transition: reducedMotion
      ? "none"
      : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
  };

  return (
    <>
      <header
        style={translateStyle}
        className="fixed top-0 left-0 right-0 z-40 h-[48px] min-[810px]:h-[56px] editorial-gutter flex items-center text-[#F5F3EF] mix-blend-difference"
      >
        <div className="grid w-full grid-cols-2 min-[810px]:grid-cols-12 items-center gap-3">
          {/* Studio Wordmark */}
          <div className="min-[810px]:col-span-4 flex items-center">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("top", reducedMotion);
              }}
              className="type-micro inline-flex min-h-[40px] items-center tracking-[0.04em] text-[#F5F3EF]"
              aria-label="Wingman Studio home"
            >
              <RollingText>WINGMAN STUDIO®</RollingText>
            </a>
          </div>

          {/* India Local Time (IST) (Desktop 1200px+) */}
          <div className="hidden min-[1200px]:flex min-[1200px]:col-span-3 items-center gap-2">
            <span className="type-micro text-[#F5F3EF]/80">IST</span>
            <span className="type-micro tabular-nums text-[#F5F3EF]">
              {studioTime}
            </span>
          </div>

          {/* Availability Status (Tablet 810px+ & Desktop) */}
          <div className="hidden min-[810px]:flex min-[810px]:col-span-6 min-[1200px]:col-span-3 items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-[6px] w-[6px] shrink-0 rounded-full opacity-0"
            />
            <span className="type-micro text-[#F5F3EF]">
              Available for projects
            </span>
          </div>

          {/* Menu Trigger */}
          <div className="min-[810px]:col-span-2 flex items-center justify-end">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-expanded={menuOpen}
              aria-controls="site-navigation-overlay"
              className="type-micro inline-flex min-h-[40px] cursor-pointer items-center pl-3 text-[#F5F3EF]"
            >
              <RollingText>Menu</RollingText>
            </button>
          </div>
        </div>
      </header>

      {/* Non-blended sage-grey availability dot aligned precisely with Status text */}
      <div
        aria-hidden="true"
        style={translateStyle}
        className="pointer-events-none fixed top-0 left-0 right-0 z-40 hidden min-[810px]:flex h-[56px] editorial-gutter items-center"
      >
        <div className="grid w-full grid-cols-12 items-center gap-3">
          <div className="col-span-4 min-[1200px]:col-span-7" />
          <div className="col-span-6 min-[1200px]:col-span-3 flex items-center">
            <span className="inline-block h-[6px] w-[6px] rounded-full bg-[#8E9A8B]" />
          </div>
          <div className="col-span-2" />
        </div>
      </div>
    </>
  );
};
