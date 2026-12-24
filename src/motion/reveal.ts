import { isPreloaded, onPreloaded } from "./stage";

/* First-time reveals. One observer watches every block on the page; a block
   that comes into view gets `data-in`, and the CSS (index.css, "Reveals") plays
   it on the graphics thread. Nothing re-renders and no script runs per frame. */

let observer: IntersectionObserver | null = null;
const waiting = new Set<Element>();

function show(el: Element) {
  // Children of a staggered list start one after another.
  const step = Number((el as HTMLElement).dataset.step);
  if (step) {
    const base = Number((el as HTMLElement).dataset.delay) || 0;
    el.querySelectorAll<HTMLElement>("[data-item]").forEach((item, i) => {
      item.style.setProperty("--rd", `${(base + i * step).toFixed(3)}s`);
    });
  }
  el.setAttribute("data-in", "");
}

onPreloaded(() => {
  waiting.forEach(show);
  waiting.clear();
});

/** One viewport rule for the whole site, so sections reveal at a consistent point. */
export function watchReveal(el: Element) {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        observer?.unobserve(e.target);
        // Held back until the opening preloader lifts, so it plays in view.
        if (isPreloaded()) show(e.target);
        else waiting.add(e.target);
      }
    },
    { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
  );
  observer.observe(el);
  return () => {
    observer?.unobserve(el);
    waiting.delete(el);
  };
}
