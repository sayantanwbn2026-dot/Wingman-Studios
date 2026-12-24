import { ArrowUp } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useReducedMotion } from "../hooks/useStudioUtils";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useContent } from "../cms/content";
import { onPageScroll, pageMetrics } from "../motion/scroll";

/* A small way home from deep in a long page. Appears after about two
   screens, steps aside near the footer (which has its own "Back to top"),
   and hides while the menu is open. Always the same corner, always 44px.
   On phones and tablets it only shows while scrolling up — the moment
   someone is heading back — so it never sits over what they're reading. */
export const BackToTop: React.FC<{ hidden?: boolean }> = ({ hidden = false }) => {
  const reduced = useReducedMotion();
  const { ui } = useContent();
  const small = useMediaQuery("(max-width: 1023px)");
  const [show, setShow] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let goingUp = false;
    return onPageScroll((y) => {
      const d = y - last;
      if (Math.abs(d) > 6) goingUp = d < 0;
      last = y;
      const { vh, max } = pageMetrics();
      let on = y > vh * 2 && y < max - vh * 0.9 && (!small || goingUp);
      // Steps aside for bars that ride along the bottom (the estimate total).
      if (on && small) {
        const bar = document.querySelector("[data-bottom-bar]")?.getBoundingClientRect();
        if (bar && bar.top < vh && bar.bottom > vh - 90) on = false;
      }
      setShow(on);
    });
  }, [small]);

  const on = show && !hidden;
  return (
    <button
      type="button"
      data-chrome=""
      onClick={() => {
        const lenis = window.__lenis;
        if (lenis && !reduced) lenis.scrollTo(0, { duration: 1.4 });
        else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        document.getElementById("main-content")?.focus({ preventScroll: true });
      }}
      aria-label={ui.backToTop}
      tabIndex={on ? 0 : -1}
      aria-hidden={!on}
      data-cursor-label={ui.cursor.top}
      className={`fixed bottom-4 right-4 z-[38] grid h-11 w-11 cursor-pointer place-items-center bg-[#1C1B19] text-[#F5F3EF] shadow-[0_6px_24px_rgba(13,13,12,0.18)] transition-[opacity,transform,background-color,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#8E9A8B] hover:text-[#1C1B19] min-[810px]:bottom-6 min-[810px]:right-6 ${
        on ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <ArrowUp className="h-4 w-4" strokeWidth={1.5} />
    </button>
  );
};
