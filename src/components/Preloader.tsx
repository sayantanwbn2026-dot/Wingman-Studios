import React, { useEffect } from "react";
import { useContent } from "../cms/content";
import { markPreloaded } from "../motion/stage";

/* The opening preloader, first visit of a session only.

   It is painted by index.html itself (#wm-boot), so the dark cover is on
   screen from the very first frame instead of after the scripts load. This
   component takes it over once the app is running:
     · fills in the words and frames from the CMS,
     · counts up for real: it waits for the fonts and the first image the
       visitor will see (anything marked data-critical, or the images in the
       first screen), never longer than MAX_MS,
     · stays up at least MIN_MS so it never just flashes,
     · then lifts off the top, unlocks scrolling and lets the page's own
       entrance animations play. */

const MIN_MS = 1250;
const MAX_MS = 4200;
const FRAME_MS = 150;
const EXIT_MS = 760;

type BootState = { p: number; stop: boolean };
declare global {
  interface Window {
    __wmBoot?: number;
    __wmBootState?: BootState;
  }
}

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

function mediaReady(el: Element): Promise<void> {
  return new Promise((resolve) => {
    const done = () => resolve();
    if (el instanceof HTMLImageElement) {
      if (el.complete) return done();
      el.addEventListener("load", done, { once: true });
      el.addEventListener("error", done, { once: true });
      return;
    }
    if (el instanceof HTMLVideoElement) {
      if (el.poster) {
        const img = new Image();
        img.onload = img.onerror = done;
        img.src = el.poster;
        return;
      }
      if (el.readyState >= 2) return done();
      el.addEventListener("loadeddata", done, { once: true });
      el.addEventListener("error", done, { once: true });
      return;
    }
    done();
  });
}

/** What the visitor sees first: marked media, else the images in view. */
function firstScreenMedia(): Element[] {
  const marked = Array.from(document.querySelectorAll("[data-critical]"));
  if (marked.length) return marked;
  const vh = window.innerHeight;
  return Array.from(document.querySelectorAll("main img, #main-content img, img"))
    .filter((img) => {
      const r = img.getBoundingClientRect();
      return r.width > 40 && r.top < vh && r.bottom > 0;
    })
    .slice(0, 3);
}

let started = false;
let frames: string[] = [];
let words = { title: "", corner: "" };

function setWords(node: HTMLElement) {
  const t = node.querySelector<HTMLElement>("[data-boot=title]");
  const c = node.querySelector<HTMLElement>("[data-boot=corner]");
  if (t && words.title && t.textContent !== words.title) t.textContent = words.title;
  if (c && words.corner && c.textContent !== words.corner) c.textContent = words.corner;
}

function run(node: HTMLElement) {
  const root = document.documentElement;
  const t0 = window.__wmBoot ?? performance.now();
  const boot = window.__wmBootState ?? { p: 0, stop: false };
  boot.stop = true; // the inline counter in index.html hands over here

  // No failsafe needed any more: the app is running.
  node.style.animation = "none";
  setWords(node);

  const count = node.querySelector<HTMLElement>("[data-boot=count]");
  const bar = node.querySelector<HTMLElement>("[data-boot=bar]");
  const img = node.querySelector<HTMLImageElement>("[data-boot=img]");

  // Continue the bar from wherever its CSS animation got to.
  let p = boot.p;
  if (bar) {
    const m = getComputedStyle(bar).transform.match(/matrix\(([^,]+)/);
    if (m) p = Math.max(p, parseFloat(m[1]) * 100);
    bar.style.animation = "none";
  }

  // Frames: preload them all, only ever show ones that have arrived.
  const loaded: string[] = [];
  const firstSrc = img?.getAttribute("src") ?? "";
  if (img?.complete && img.naturalWidth && firstSrc) loaded.push(firstSrc);
  frames.forEach((src) => {
    if (src === firstSrc) return;
    const im = new Image();
    im.decoding = "async";
    im.onload = () => {
      if (!loaded.includes(src)) loaded.push(src);
    };
    im.src = src;
  });
  if (img) {
    img.addEventListener(
      "load",
      () => {
        img.classList.add("is-on");
        if (firstSrc && !loaded.includes(firstSrc)) loaded.unshift(firstSrc);
      },
      { once: true }
    );
    if (img.complete && img.naturalWidth) img.classList.add("is-on");
  }
  let frameAt = 0;
  let frameIdx = 0;

  let target = 92;
  let readyAt = 0;
  let exiting = false;

  const ready = Promise.race([
    (async () => {
      // Let the first page render and mark its media.
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      await Promise.all([
        document.fonts?.ready.catch(() => undefined),
        ...firstScreenMedia().map(mediaReady),
      ]);
    })(),
    wait(Math.max(0, MAX_MS - (performance.now() - t0))),
  ]);
  void ready.then(() => {
    target = 100;
    readyAt = performance.now();
  });

  const exit = () => {
    exiting = true;
    try {
      sessionStorage.setItem("wingman_preloader_seen", "1");
    } catch {
      /* ignore */
    }
    root.classList.remove("wm-lock");
    window.__lenis?.start();
    const theme = document.querySelector('meta[name="theme-color"]');
    theme?.setAttribute("content", "#F5F3EF");
    markPreloaded();
    node.style.transition = `clip-path ${EXIT_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`;
    node.style.clipPath = "inset(0 0 100% 0)";
    window.setTimeout(() => {
      node.remove();
      root.classList.remove("wm-boot");
    }, EXIT_MS + 60);
  };

  window.__lenis?.stop();

  const tick = (now: number) => {
    if (exiting) return;
    // Ease toward the target; once everything has arrived, finish briskly.
    const gap = target - p;
    p += target === 100 ? Math.max(gap * 0.14, 0.9) : gap * 0.025;
    p = Math.min(p, target);
    const shown = Math.floor(p);
    if (count) count.textContent = `${String(shown).padStart(2, "0")}%`;
    if (bar) bar.style.transform = `scaleX(${p / 100})`;

    if (img && loaded.length > 1 && now - frameAt > FRAME_MS) {
      frameAt = now;
      frameIdx = (frameIdx + 1) % loaded.length;
      img.src = loaded[frameIdx];
    }

    if (p >= 100 && readyAt && now - t0 >= MIN_MS) {
      // A beat on 100% before lifting.
      window.setTimeout(exit, 140);
      exiting = true;
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export const Preloader: React.FC = () => {
  const { ui } = useContent();

  // The words and frames follow the CMS, even mid-count.
  useEffect(() => {
    frames = ui.preloader.frames.map((f) => f.src).filter(Boolean);
    words = { title: ui.preloader.title, corner: ui.preloader.corner };
    const node = document.getElementById("wm-boot");
    if (node) setWords(node);
  }, [ui.preloader]);

  useEffect(() => {
    if (started) return;
    started = true;
    const node = document.getElementById("wm-boot");
    const root = document.documentElement;
    if (!node || !root.classList.contains("wm-boot")) {
      node?.remove();
      root.classList.remove("wm-boot", "wm-lock");
      markPreloaded();
      return;
    }
    run(node);
  }, []);

  return null;
};
