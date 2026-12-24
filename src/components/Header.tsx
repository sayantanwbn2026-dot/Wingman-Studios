import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { TOUCH } from "../motion/device";
import { onPageLayout, onPageScroll } from "../motion/scroll";
import { linkProps, usePath } from "../router";
import { RollingText } from "./RollingText";
import { useContent } from "../cms/content";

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
  const { settings, navigation } = useContent();
  const NAV = navigation.items.filter((n) => n.inHeader);
  const homeItem = navigation.items.find((n) => n.href === "/");
  const aboutItem = navigation.items.find((n) => n.href === "/about");
  const [hidden, setHidden] = useState(false);
  /* The bar appears once the page moves off the top, takes the tone of the
     section beneath it, and clears again back at the top. */
  const [scrolled, setScrolled] = useState(false);
  const [tone, setTone] = useState<"light" | "dark">("light");

  /* The tone is read only when something new reaches the bar: an observer
     watches a thin band behind it, and a rest after scrolling checks once
     more. (Reading it every few pixels kept phones busy the whole way down.) */
  const away = useRef(false);
  const readTone = useRef(() => setTone(surfaceUnderBar()));
  useLayoutEffect(() => {
    const read = () => {
      // Slid away: nobody sees the tone. It is read again on the way back in.
      if (!away.current) readTone.current();
    };
    read();
    let settle = 0;
    const later = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(read, 120);
    };
    const io = new IntersectionObserver(read, {
      rootMargin: `-${BAR_PROBE_Y}px 0px -95% 0px`,
    });
    const known = new WeakSet<Element>();
    const collect = () => {
      document.querySelectorAll("#main-content section, #main-content article, #main-content figure, footer").forEach((el) => {
        if (known.has(el)) return;
        known.add(el);
        io.observe(el);
      });
      later();
    };
    collect();
    const offLayout = onPageLayout(collect);
    const offScroll = onPageScroll(later);
    return () => {
      window.clearTimeout(settle);
      io.disconnect();
      offLayout();
      offScroll();
    };
  }, [path]);

  useEffect(() => {
    let last = window.scrollY;
    setScrolled(last > 8);
    return onPageScroll((y) => {
      const delta = y - last;
      last = y;
      setScrolled(y > 8);
      const next = y < 80 ? false : delta > 8 ? true : delta < -6 ? false : away.current;
      if (next === away.current) return;
      away.current = next;
      if (!next) readTone.current();
      setHidden(next);
    });
  }, []);

  const translateStyle: React.CSSProperties = {
    transform: hidden && !menuOpen ? "translate3d(0, -100%, 0)" : "translate3d(0, 0, 0)",
    transition: reducedMotion
      ? "none"
      : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
  };

  const barOn = scrolled && !menuOpen;
  const dark = tone === "dark";

  return (
    <>
      {/* The bar's ground, in the tone of the section beneath it: frosted glass
          with a mouse, near-solid on touch screens (a live blur of the page
          behind it, redrawn on every scroll step, is too much for a phone). */}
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
        className={`pointer-events-none fixed top-0 left-0 right-0 z-[39] h-[48px] min-[810px]:h-[56px] border-b ${
          TOUCH ? "" : "backdrop-blur-[14px] backdrop-saturate-150"
        } ${
          dark
            ? `${TOUCH ? "bg-[#1C1B19]" : "bg-[#1C1B19]/72"} border-[#F5F3EF]/10`
            : `${TOUCH ? "bg-[#F5F3EF]" : "bg-[#F5F3EF]/78"} border-[#2A2926]/8`
        }`}
      />
      <header
        data-chrome=""
        style={translateStyle}
        // Tabbing into a header that slid away on scroll brings it back.
        onFocusCapture={() => {
          away.current = false;
          readTone.current();
          setHidden(false);
        }}
        className="fixed top-0 left-0 right-0 z-40 h-[48px] min-[810px]:h-[56px] editorial-gutter flex items-center"
      >
        <div
          className={`grid w-full grid-cols-2 min-[810px]:grid-cols-12 items-center gap-3 transition-colors duration-300 ${
            dark ? "text-[#F5F3EF]" : "text-[#1C1B19]"
          }`}
        >
          {/* Studio Wordmark */}
          <div className="min-[810px]:col-span-4 min-[1200px]:col-span-3 flex items-center">
            <a
              {...linkProps("/")}
              className="type-micro inline-flex min-h-[40px] items-center tracking-[0.04em]"
              aria-label={navigation.homeLabel}
            >
              <RollingText>{settings.wordmarkSmall}</RollingText>
            </a>
          </div>

          {/* Availability Status (Tablet 810px+ & Desktop) */}
          <div className="hidden min-[810px]:flex min-[810px]:col-span-6 min-[1200px]:col-span-4 items-center gap-2">
            {settings.availability.show ? (
              <>
                <span
                  aria-hidden="true"
                  className="inline-block h-[6px] w-[6px] shrink-0 rounded-full bg-[#8E9A8B]"
                />
                <span className="type-micro">{settings.availability.label}</span>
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
                    className={`type-micro inline-flex min-h-[40px] items-center transition-opacity duration-300 ${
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
              className="type-micro hidden min-h-[40px] items-center min-[810px]:inline-flex min-[1200px]:hidden"
            >
              <RollingText>{path === "/about" ? homeItem?.label ?? "Home" : aboutItem?.label ?? "About"}</RollingText>
            </a>
            <button
              type="button"
              onClick={onOpenMenu}
              aria-expanded={menuOpen}
              aria-controls="site-navigation-overlay"
              className="type-micro inline-flex min-h-[40px] cursor-pointer items-center pl-3"
            >
              <RollingText>{navigation.menuLabel}</RollingText>
            </button>
          </div>
        </div>
      </header>

    </>
  );
};
