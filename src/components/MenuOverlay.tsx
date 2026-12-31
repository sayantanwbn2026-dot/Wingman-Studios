import React, { useEffect, useRef, useState } from "react";
import { useContent } from "../cms/content";
import { sized } from "../cms/images";
import { isExternal, paren, profileLinks, safeHref, splitHref } from "../cms/text";
import {
  useReducedMotion,
} from "../hooks/useStudioUtils";
import { navigate, usePath, warmRoute } from "../router";
import { RollingText } from "./RollingText";
import { StudioClock } from "./StudioClock";
import { openSearch } from "./CommandPalette";
import { Search } from "lucide-react";

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
}

const SLIDE = "560ms cubic-bezier(0.65, 0, 0.35, 1)";

export const MenuOverlay: React.FC<MenuOverlayProps> = ({ open, onClose }) => {
  const reducedMotion = useReducedMotion();
  const { settings, navigation, footer, ui } = useContent();
  const STUDIO_EMAIL = settings.email;
  const MENU_DESTINATIONS = navigation.items;
  const path = usePath();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Lenis drives the scroll itself, so body overflow alone no longer holds
    // the page still behind the overlay.
    window.__lenis?.stop();
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.__lenis?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_EMAIL);
    } catch {
      // ignore fallback
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      id="site-navigation-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={navigation.menuAriaLabel}
      aria-hidden={!open}
      className={`fixed inset-0 z-50 overflow-hidden bg-[#1C1B19] text-[#F5F3EF] ${
        open ? "pointer-events-auto" : "pointer-events-none"
      }`}
      style={{
        // A sheet coming down while its contents hold still (see PageTransition).
        transform: open || reducedMotion ? "translateY(0%)" : "translateY(-100%)",
        opacity: open || !reducedMotion ? 1 : 0,
        // Fully hidden once closed, so the full-screen overlay (and its
        // preview images) drops out of compositing and hit-testing.
        visibility: open ? "visible" : "hidden",
        transition: reducedMotion
          ? `opacity 160ms linear, visibility 0s linear ${open ? "0s" : "160ms"}`
          : `transform ${SLIDE}, visibility 0s linear ${open ? "0s" : "560ms"}`,
      }}
    >
      <div
        data-lenis-prevent=""
        className="flex h-full flex-col justify-between overflow-y-auto overscroll-contain"
        style={{
          transform: open || reducedMotion ? "translateY(0%)" : "translateY(100%)",
          transition: reducedMotion ? "none" : `transform ${SLIDE}`,
        }}
      >
      {/* Top Bar */}
      <div className="h-[48px] min-[810px]:h-[56px] editorial-gutter flex items-center justify-between border-b border-[#F5F3EF]/12">
        <a
          href="/"
          tabIndex={open ? 0 : -1}
          onClick={(e) => {
            e.preventDefault();
            onClose();
            // After the close has released the scroll lock.
            requestAnimationFrame(() => navigate("/"));
          }}
          className="type-micro inline-flex min-h-[40px] items-center text-[#F5F3EF]"
        >
          {settings.wordmarkSmall}
        </a>

        <div className="hidden min-[810px]:flex items-center gap-2">
          {settings.availability.show ? (
            <>
              <span className="inline-block h-[6px] w-[6px] rounded-full bg-[#8E9A8B]" />
              <span className="type-micro text-[#F5F3EF]/60">{settings.availability.label}</span>
            </>
          ) : null}
        </div>

        <div className="flex items-center gap-1">
          {ui.command.show ? (
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={() => {
                onClose();
                requestAnimationFrame(openSearch);
              }}
              className="type-micro inline-flex min-h-[40px] cursor-pointer items-center gap-2 px-3 text-[#F5F3EF]/70 transition-colors hover:text-[#F5F3EF]"
            >
              <Search className="h-3.5 w-3.5" strokeWidth={1.5} />
              <RollingText>{ui.command.label}</RollingText>
            </button>
          ) : null}
          <button
            ref={closeBtnRef}
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={onClose}
            className="type-micro inline-flex min-h-[40px] cursor-pointer items-center pl-4 text-[#F5F3EF]"
          >
            <RollingText>{navigation.closeLabel}</RollingText>
          </button>
        </div>
      </div>

      {/* Main Navigation Area */}
      <div className="editorial-gutter my-auto py-8 w-full">
        <div className="grid grid-cols-1 min-[1200px]:grid-cols-12 gap-8 items-center">
          {/* Desktop Editorial Preview Frame */}
          <div className="hidden min-[1200px]:block min-[1200px]:col-span-5 pr-10">
            <div className="relative w-full max-w-[380px] aspect-[4/3] overflow-hidden bg-[#0D0D0C]">
              {MENU_DESTINATIONS.map((dest, idx) => (
                <img
                  key={dest.number + dest.label}
                  src={sized(dest.image, 380)}
                  alt={dest.alt}
                  className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
                  style={{ opacity: hoveredIdx === idx ? 1 : 0 }}
                  loading="lazy"
                />
              ))}
            </div>
          </div>

          {/* Numbered Navigation Links */}
          <nav
            aria-label="Primary"
            className="min-[1200px]:col-span-7 border-t border-[#F5F3EF]/16"
          >
            {MENU_DESTINATIONS.map((raw, idx) => {
              const href = safeHref(raw.href);
              const item = { ...raw, ...splitHref(href) };
              const external = isExternal(href);
              // "You are here" only for the page itself, not a section of it.
              const current = !external && !item.targetId && (item.page === path || (item.page !== "/" && path.startsWith(`${item.page}/`)));
              return (
              <a
                key={item.number + item.label}
                href={href}
                aria-current={current ? "page" : undefined}
                tabIndex={open ? 0 : -1}
                onMouseEnter={() => {
                  setHoveredIdx(idx);
                  if (!external) warmRoute(item.page);
                }}
                onFocus={() => setHoveredIdx(idx)}
                onTouchStart={() => {
                  if (!external) warmRoute(item.page);
                }}
                onClick={(e) => {
                  if (external) return;
                  e.preventDefault();
                  onClose();
                  // After the close has released the scroll lock.
                  requestAnimationFrame(() => navigate(item.page, item.targetId));
                }}
                className="group flex items-baseline justify-between border-b border-[#F5F3EF]/16 py-5 min-[810px]:py-6 text-[#F5F3EF] transition-colors"
              >
                <div className="flex items-baseline gap-6 min-[810px]:gap-10">
                  <span className="type-micro tabular-nums text-[#8A867E]">
                    {paren(item.number)}
                  </span>
                  <span className="type-editorial-lg">
                    <RollingText>{item.label}</RollingText>
                  </span>
                </div>
                {current ? (
                  <span className="type-micro flex items-center gap-2 text-[#A9A59D]">
                    <span aria-hidden="true" className="inline-block h-[6px] w-[6px] rounded-full bg-[#8E9A8B]" />
                    {navigation.youAreHere}
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="type-small text-[#8A867E] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#F5F3EF]"
                  >
                    →
                  </span>
                )}
              </a>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Supporting Footer Bar inside Menu */}
      <div className="editorial-gutter py-6 border-t border-[#F5F3EF]/12">
        <div className="grid grid-cols-1 min-[810px]:grid-cols-12 gap-6 items-end">
          {/* Email */}
          <div className="min-[810px]:col-span-5 flex flex-col gap-1.5">
            <span className="type-micro text-[#8A867E]">{navigation.enquiriesLabel}</span>
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={handleCopyEmail}
              data-cursor-label={
                copied ? footer.copiedLabel : footer.copyLabel
              }
              className="type-body w-fit cursor-pointer text-left text-[#F5F3EF] hover:text-[#A9A59D] transition-colors"
            >
              {copied ? footer.copiedLabel : STUDIO_EMAIL}
            </button>
          </div>

          {/* Social Links (only real profiles) */}
          {profileLinks(settings.social).length ? (
          <div className="min-[810px]:col-span-4 flex flex-col gap-1.5">
            <span className="type-micro text-[#8A867E]">{navigation.socialLabel}</span>
            <div className="flex flex-wrap items-center gap-5">
              {profileLinks(settings.social).map((soc) => (
                <a
                  key={soc.label}
                  href={safeHref(soc.href)}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={open ? 0 : -1}
                  className="type-small text-[#F5F3EF]"
                >
                  <RollingText>{soc.label}</RollingText>
                </a>
              ))}
            </div>
          </div>
          ) : null}

          {/* India Local Time (IST) */}
          <div className="min-[810px]:col-span-3 min-[810px]:col-start-10 flex flex-col min-[810px]:items-end gap-1.5">
            <span className="type-micro text-[#8A867E]">{navigation.localTimeLabel}</span>
            <span className="type-small tabular-nums text-[#F5F3EF]">
              {settings.hours.timezoneLabel} <StudioClock active={open} />
            </span>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};
