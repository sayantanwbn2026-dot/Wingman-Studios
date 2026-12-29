import { useEffect, useState } from "react";

/**
 * The page's smooth-scroll engine, once it's there. It's loaded a moment
 * after the first paint (and never on a browser that asks for less motion),
 * so anything that drives the page has to wait for it rather than look once.
 */
export function useLenis() {
  const [lenis, setLenis] = useState(() => (typeof window === "undefined" ? null : window.__lenis ?? null));

  useEffect(() => {
    if (lenis) return;
    let t = 0;
    let tries = 0;
    const look = () => {
      if (window.__lenis) setLenis(window.__lenis);
      else if (tries++ < 80) t = window.setTimeout(look, 50);
    };
    look();
    return () => window.clearTimeout(t);
  }, [lenis]);

  return lenis;
}
