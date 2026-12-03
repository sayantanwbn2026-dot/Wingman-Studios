import { useMotionValueEvent, useScroll } from "framer-motion";
import React, { useRef, useState } from "react";
import {
  useReducedMotion,
} from "../hooks/useStudioUtils";
import { linkProps, usePath } from "../router";
import { RollingText } from "./RollingText";
import { StudioClock } from "./StudioClock";

interface HeaderProps {
  menuOpen: boolean;
  onOpenMenu: () => void;
}

const NAV = [
  { to: "/work", label: "Work" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export const Header: React.FC<HeaderProps> = ({ menuOpen, onOpenMenu }) => {
  const reducedMotion = useReducedMotion();
  const path = usePath();
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);

  // Framer reads the scroll position once per frame in its batched read
  // phase; reading window.scrollY inside a scroll listener forced an extra
  // style + layout pass on every scroll event.
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (currentY) => {
    const delta = currentY - lastScrollY.current;

    if (currentY < 80) {
      setHidden(false);
    } else if (delta > 8) {
      setHidden(true);
    } else if (delta < -6) {
      setHidden(false);
    }

    lastScrollY.current = currentY;
  });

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
          <div className="min-[810px]:col-span-4 min-[1200px]:col-span-3 flex items-center">
            <a
              {...linkProps("/")}
              className="type-micro inline-flex min-h-[40px] items-center tracking-[0.04em] text-[#F5F3EF]"
              aria-label="Wingman Studio home"
            >
              <RollingText>WINGMAN STUDIO®</RollingText>
            </a>
          </div>

          {/* India Local Time (IST) (Desktop 1200px+) */}
          <div className="hidden min-[1200px]:flex min-[1200px]:col-span-2 items-center gap-2">
            <span className="type-micro text-[#F5F3EF]/80">IST</span>
            <StudioClock className="type-micro tabular-nums text-[#F5F3EF]" />
          </div>

          {/* Availability Status (Tablet 810px+ & Desktop) */}
          <div className="hidden min-[810px]:flex min-[810px]:col-span-6 min-[1200px]:col-span-2 items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-[6px] w-[6px] shrink-0 rounded-full opacity-0"
            />
            <span className="type-micro text-[#F5F3EF]">
              Available for projects
            </span>
          </div>

          {/* Primary pages (wide screens) + Menu Trigger */}
          <div className="min-[810px]:col-span-2 min-[1200px]:col-span-5 flex items-center justify-end gap-5">
            <nav aria-label="Primary" className="hidden items-center gap-5 min-[1200px]:flex">
              {NAV.map((n) => {
                const current = path === n.to || path.startsWith(`${n.to}/`);
                return (
                  <a
                    key={n.to}
                    {...linkProps(n.to)}
                    aria-current={current ? "page" : undefined}
                    className={`type-micro inline-flex min-h-[40px] items-center text-[#F5F3EF] transition-opacity duration-300 ${
                      current ? "underline decoration-1 underline-offset-[6px]" : "opacity-70 hover:opacity-100"
                    }`}
                  >
                    <RollingText>{n.label}</RollingText>
                  </a>
                );
              })}
            </nav>
            <a
              {...linkProps(path === "/about" ? "/" : "/about")}
              className="type-micro hidden min-h-[40px] items-center text-[#F5F3EF] min-[810px]:inline-flex min-[1200px]:hidden"
            >
              <RollingText>{path === "/about" ? "Home" : "About"}</RollingText>
            </a>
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
          <div className="col-span-4 min-[1200px]:col-span-5" />
          <div className="col-span-6 min-[1200px]:col-span-2 flex items-center">
            <span className="inline-block h-[6px] w-[6px] rounded-full bg-[#8E9A8B]" />
          </div>
          <div className="col-span-2 min-[1200px]:col-span-5" />
        </div>
      </div>
    </>
  );
};
