import { useMotionValueEvent, useScroll } from "framer-motion";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  useReducedMotion,
} from "../hooks/useStudioUtils";
import { linkProps, usePath } from "../router";
import { RollingText } from "./RollingText";
import { useContent } from "../cms/content";
import { StudioClock } from "./StudioClock";
import { openSearch, searchShortcut } from "./CommandPalette";

interface HeaderProps {
  menuOpen: boolean;
  onOpenMenu: () => void;
}


/* What's under the bar: walk the stack at the bar's centre line, skipping
   fixed chrome, to the first painted background (or image/video, which
   count as dark). Returns "dark" when that surface is dark. */
const BAR_PROBE_Y = 24;
function surfaceUnderBar(): "light" | "dark" {
  const x = window.innerWidth / 2;
  for (const el of document.elementsFromPoint(x, BAR_PROBE_Y)) {
    if (el.closest("[data-chrome]")) continue;
    if (el instanceof HTMLImageElement || el instanceof HTMLVideoElement || el instanceof HTMLCanvasElement) return "dark";
    const bg = getComputedStyle(el).backgroundColor;
    const m = bg.match(/rgba?\(([^)]+)\)/);
    if (!m) continue;
    const [r, g, b, a = 1] = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);
    if (a < 0.5) continue;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128 ? "dark" : "light";
  }
  return "light";
}

export const Header: React.FC<HeaderProps> = ({ menuOpen, onOpenMenu }) => {
  const reducedMotion = useReducedMotion();
  const path = usePath();
  const { settings, navigation, ui } = useContent();
  const NAV = navigation.items.filter((n) => n.inHeader);
  const homeItem = navigation.items.find((n) => n.href === "/");
  const aboutItem = navigation.items.find((n) => n.href === "/about");
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);
  /* Translucent bar: appears once the page moves off the top, takes the
     tone of the section beneath it, and clears again back at the top. */
  const [scrolled, setScrolled] = useState(false);
  const [tone, setTone] = useState<"light" | "dark">("light");
  const probeAt = useRef(-1);
  const probe = useCallback(() => {
    probeAt.current = window.scrollY;
    setTone(surfaceUnderBar());
  }, []);
  // Re-probe after page changes and once a scroll settles.
  useEffect(() => {
    const t = window.setTimeout(probe, 120);
    return () => window.clearTimeout(t);
  }, [path, probe]);
  useEffect(() => {
    let t = 0;
    const settle = () => {
      window.clearTimeout(t);
      t = window.setTimeout(probe, 90);
    };
    window.addEventListener("scroll", settle, { passive: true });
    window.addEventListener("resize", settle);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", settle);
      window.removeEventListener("resize", settle);
    };
  }, [probe]);

  // Framer reads the scroll position once per frame in its batched read
  // phase; reading window.scrollY inside a scroll listener forced an extra
  // style + layout pass on every scroll event.
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (currentY) => {
    const delta = currentY - lastScrollY.current;
    setScrolled(currentY > 8);
    // Probe at most every 40px of travel so the tone flips as sections pass.
    if (Math.abs(currentY - probeAt.current) > 40) probe();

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

  const barOn = scrolled && !menuOpen;

  return (
    <>
      {/* Frosted fill under the blended header text. A sibling, not a
          child: inside the header it would be caught by its blend mode. */}
      <div
        aria-hidden="true"
        data-chrome=""
        style={{
          ...translateStyle,
          opacity: barOn ? 1 : 0,
          transition: reducedMotion
            ? "none"
            : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 360ms ease, background-color 360ms ease, border-color 360ms ease",
        }}
        className={`pointer-events-none fixed top-0 left-0 right-0 z-[39] h-[48px] min-[810px]:h-[56px] border-b backdrop-blur-[14px] backdrop-saturate-150 ${
          tone === "dark" ? "bg-[#1C1B19]/62 border-[#F5F3EF]/8" : "bg-[#F5F3EF]/72 border-[#2A2926]/8"
        }`}
      />
      <header
        data-chrome=""
        style={translateStyle}
        className="fixed top-0 left-0 right-0 z-40 h-[48px] min-[810px]:h-[56px] editorial-gutter flex items-center text-[#F5F3EF] mix-blend-difference"
      >
        <div className="grid w-full grid-cols-2 min-[810px]:grid-cols-12 items-center gap-3">
          {/* Studio Wordmark */}
          <div className="min-[810px]:col-span-4 min-[1200px]:col-span-3 flex items-center">
            <a
              {...linkProps("/")}
              className="type-micro inline-flex min-h-[40px] items-center tracking-[0.04em] text-[#F5F3EF]"
              aria-label={navigation.homeLabel}
            >
              <RollingText>{settings.wordmarkSmall}</RollingText>
            </a>
          </div>

          {/* India Local Time (IST) (Desktop 1200px+) */}
          <div className="hidden min-[1200px]:flex min-[1200px]:col-span-2 items-center gap-2">
            <span className="type-micro text-[#F5F3EF]/80">{settings.hours.timezoneLabel}</span>
            <StudioClock className="type-micro tabular-nums text-[#F5F3EF]" />
          </div>

          {/* Availability Status (Tablet 810px+ & Desktop) */}
          <div className="hidden min-[810px]:flex min-[810px]:col-span-6 min-[1200px]:col-span-2 items-center gap-2">
            {settings.availability.show ? (
              <>
                <span
                  aria-hidden="true"
                  className="inline-block h-[6px] w-[6px] shrink-0 rounded-full opacity-0"
                />
                <span className="type-micro text-[#F5F3EF]">{settings.availability.label}</span>
              </>
            ) : null}
          </div>

          {/* Primary pages (wide screens) + Menu Trigger */}
          <div className="min-[810px]:col-span-2 min-[1200px]:col-span-5 flex items-center justify-end gap-5">
            <nav aria-label="Primary" className="hidden items-center gap-5 min-[1200px]:flex">
              {NAV.map((n) => {
                const to = n.href.split("#")[0] || "/";
                const current = path === to || (to !== "/" && path.startsWith(`${to}/`));
                return (
                  <a
                    key={n.href}
                    {...linkProps(to, n.href.split("#")[1])}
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
              <RollingText>{path === "/about" ? homeItem?.label ?? "Home" : aboutItem?.label ?? "About"}</RollingText>
            </a>
            {ui.command.show ? (
              <button
                type="button"
                onClick={openSearch}
                aria-keyshortcuts="Meta+K Control+K"
                className="type-micro hidden min-h-[40px] cursor-pointer items-center gap-2 text-[#F5F3EF] opacity-70 transition-opacity duration-300 hover:opacity-100 min-[1200px]:inline-flex"
              >
                <RollingText>{ui.command.label}</RollingText>
                <span className="border border-[#F5F3EF]/40 px-1.5 py-0.5 text-[10px] leading-none tracking-[0.04em]">{searchShortcut()}</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={onOpenMenu}
              aria-expanded={menuOpen}
              aria-controls="site-navigation-overlay"
              className="type-micro inline-flex min-h-[40px] cursor-pointer items-center pl-3 text-[#F5F3EF]"
            >
              <RollingText>{navigation.menuLabel}</RollingText>
            </button>
          </div>
        </div>
      </header>

      {/* Non-blended sage-grey availability dot aligned precisely with Status text */}
      <div
        aria-hidden="true"
        data-chrome=""
        style={translateStyle}
        className="pointer-events-none fixed top-0 left-0 right-0 z-40 hidden min-[810px]:flex h-[56px] editorial-gutter items-center"
      >
        <div className="grid w-full grid-cols-12 items-center gap-3">
          <div className="col-span-4 min-[1200px]:col-span-5" />
          <div className="col-span-6 min-[1200px]:col-span-2 flex items-center">
            {settings.availability.show ? <span className="inline-block h-[6px] w-[6px] rounded-full bg-[#8E9A8B]" /> : null}
          </div>
          <div className="col-span-2 min-[1200px]:col-span-5" />
        </div>
      </div>
    </>
  );
};
