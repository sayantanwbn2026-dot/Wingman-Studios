import React, { useEffect } from "react";
import { useContent } from "../cms/content";
import { markPreloaded } from "../motion/stage";
import { outputDelay, scheduleOpening } from "../motion/openingSound";

/* The opening.

   index.html paints it (#wm-boot) before any script runs: a dark screen, a
   hairline growing out from the centre, the wing drawing itself above it, a
   count below. This takes it over once the app is running:

   1. Loading — the count and the line track what the visitor will actually
      see first (fonts, then the first images on screen), never shorter than
      MIN_MS, never longer than MAX_MS.
   2. Ready — the wing fills, the count becomes "Enter", a glint runs along
      the line. A tap anywhere (or Enter/Space) goes in; a tap made while it
      was still loading counts, and opens it the moment it's ready.
   3. Opening — the line catches (a glass tick), opens from the centre, and
      the screen splits along it: top half up, bottom half down, the page
      settling into place behind. The air in the sound peaks as the halves
      move fastest; a low chord lands as the site arrives.

   Browsers allow sound only after a gesture, so that tap is what makes the
   sound possible. The picture waits for the sound: the first frame is
   timed to when the first sample leaves the speakers (audio output clock),
   so even on Bluetooth the two land together. */

const MIN_MS = 1500;
const MAX_MS = 4200;
const SPLIT_AT = 120;
const SPLIT_MS = 1200;
const EASE_SPLIT = "cubic-bezier(0.76, 0, 0.24, 1)";
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
/** About a frame and a half: from asking for a change to seeing it. */
const DISPLAY_LAG = 26;

type BootState = { p: number; stop: boolean };
declare global {
  interface Window {
    __wmBoot?: number;
    __wmBootState?: BootState;
    __wmAudio?: AudioContext;
    __wmIntent?: boolean;
    __wmOnIntent?: () => void;
    __wmSetSound?: (on: boolean, keep: boolean) => void;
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

/** What the visitor sees first: media marked data-critical, else the images in view. */
function firstScreenMedia(): Element[] {
  const marked = Array.from(document.querySelectorAll("[data-critical]"));
  if (marked.length) return marked;
  const vh = window.innerHeight;
  return Array.from(document.querySelectorAll("#main-content img"))
    .filter((img) => {
      const r = img.getBoundingClientRect();
      return r.width > 40 && r.top < vh && r.bottom > 0;
    })
    .slice(0, 3);
}

/** A context woken by the tap can still read 0 for a moment before its
 *  clock starts moving; scheduling against that would land in the past.
 *  Wait (briefly) until it's really running. */
async function clockRunning(ctx: AudioContext, timeout = 200): Promise<boolean> {
  const until = performance.now() + timeout;
  const first = ctx.currentTime;
  while (performance.now() < until) {
    if (ctx.state === "running" && ctx.currentTime > first && ctx.currentTime > 0.01) return true;
    await wait(8);
  }
  return ctx.state === "running" && ctx.currentTime > 0;
}

/** When something scheduled on the audio clock at `t` will reach the ears,
 *  in performance.now() time. The output timestamp is used only when it
 *  agrees with the clock (it can lag just after start). */
function heardAt(ctx: AudioContext, t: number): number {
  const ts = ctx.getOutputTimestamp?.();
  const plain = performance.now() + (t - ctx.currentTime + outputDelay(ctx)) * 1000;
  const tc = ts?.contextTime ?? 0;
  const tp = ts?.performanceTime ?? 0;
  if (tc > 0 && tp > 0 && Math.abs(ctx.currentTime - tc) < 0.15) {
    const viaTs = tp + (t - tc) * 1000;
    // Both estimate the same moment; trust the timestamp if it's sane.
    if (Math.abs(viaTs - plain) < 120) return viaTs;
  }
  return plain;
}

let started = false;
let phase: "loading" | "ready" | "opening" | "done" = "loading";
let words = { title: "", corner: "", enter: "", on: "", off: "" };
let sound = { enabled: true, volume: 0.7 };

function applyWords(node: HTMLElement) {
  const set = (sel: string, v: string) => {
    const el = node.querySelector<HTMLElement>(sel);
    if (el && v && el.textContent !== v) el.textContent = v;
  };
  set("[data-boot=title]", words.title);
  set("[data-boot=corner]", words.corner);
  set("[data-boot=enter]", words.enter);
  if (words.title) node.setAttribute("aria-label", words.title);
  const btn = node.querySelector<HTMLElement>("[data-boot=sound]");
  if (!btn) return;
  if (words.on) btn.setAttribute("data-on", words.on);
  if (words.off) btn.setAttribute("data-off", words.off);
  if (!sound.enabled) {
    node.setAttribute("data-sound", "off");
    btn.style.visibility = "hidden";
  } else {
    btn.style.visibility = "";
    let stored: string | null = null;
    try {
      stored = localStorage.getItem("wingman_sound");
    } catch {
      /* ignore */
    }
    // The CMS sets the default; a visitor's own choice always wins.
    window.__wmSetSound?.(stored ? stored === "on" : node.getAttribute("data-sound") !== "off", false);
  }
}

function run(node: HTMLElement) {
  const app = document.getElementById("root");
  if (app) app.inert = true;
  window.__lenis?.stop();

  const t0 = window.__wmBoot ?? performance.now();
  const boot = window.__wmBootState ?? { p: 0, stop: false };
  boot.stop = true; // the inline counter in index.html hands over here
  node.style.animation = "none"; // the app is running: no failsafe needed
  applyWords(node);

  const count = node.querySelector<HTMLElement>("[data-boot=count]");
  const halves = Array.from(node.querySelectorAll<HTMLElement>(".wmb-l, .wmb-r"));

  // Continue the line from wherever its CSS animation had got to.
  let p = boot.p;
  const m = halves[0] ? /matrix\(([^,]+)/.exec(getComputedStyle(halves[0]).transform) : null;
  if (m) p = Math.max(p, parseFloat(m[1]) * 100);
  for (const h of halves) {
    h.style.animation = "none";
    h.style.transform = `scaleX(${p / 100})`;
  }

  let target = 92;
  let readyAt = 0;
  void Promise.race([
    (async () => {
      // Let the first page render and mark its media.
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      await Promise.all([document.fonts?.ready.catch(() => undefined), ...firstScreenMedia().map(mediaReady)]);
    })(),
    wait(Math.max(0, MAX_MS - (performance.now() - t0))),
  ]).then(() => {
    target = 100;
    readyAt = performance.now();
  });

  const tick = (now: number) => {
    if (phase !== "loading") return;
    const gap = target - p;
    p = Math.min(target, p + (target === 100 ? Math.max(gap * 0.12, 0.6) : gap * 0.02));
    if (count) count.textContent = String(Math.floor(p)).padStart(3, "0");
    const s = `scaleX(${(p / 100).toFixed(4)})`;
    for (const h of halves) h.style.transform = s;
    if (p >= 100 && readyAt && now - t0 >= MIN_MS) {
      ready(node);
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function ready(node: HTMLElement) {
  phase = "ready";
  node.classList.add("is-ready");
  node.setAttribute("data-cursor-label", words.enter || "Enter");
  const btn = node.querySelector<HTMLButtonElement>("[data-boot=enter]");
  if (btn) {
    btn.tabIndex = 0;
    // The way in takes focus for keyboard and screen-reader users (no ring
    // for anyone who hasn't touched the keyboard).
    window.setTimeout(() => btn.focus({ preventScroll: true }), 320);
  }
  window.__wmOnIntent = () => void go(node);
  // They already tapped while it was loading: let the wing fill, then open.
  if (window.__wmIntent) window.setTimeout(() => void go(node), 520);
}

async function go(node: HTMLElement) {
  if (phase !== "ready") return;
  phase = "opening";
  window.__wmOnIntent = undefined;
  // Instant acknowledgement; the choreographed part follows with the sound.
  node.classList.add("is-going");
  try {
    sessionStorage.setItem("wingman_preloader_seen", "1");
    localStorage.setItem("wingman_entered", String(Date.now()));
  } catch {
    /* private mode: it simply shows again next time */
  }

  let delay = 0;
  const ctx = sound.enabled && node.getAttribute("data-sound") === "on" ? window.__wmAudio : undefined;
  if (ctx) {
    let running = false;
    try {
      if (ctx.state !== "running") await Promise.race([ctx.resume(), wait(250)]);
      running = await clockRunning(ctx);
    } catch {
      /* no sound, then */
    }
    if (running) {
      const at = ctx.currentTime + 0.05;
      scheduleOpening(ctx, at, sound.volume);
      // Once the chord has rung out, let the audio hardware sleep.
      window.setTimeout(() => {
        void ctx.close().catch(() => undefined);
        if (window.__wmAudio === ctx) window.__wmAudio = undefined;
      }, 5500);
      // A change asked of the page reaches the screen a frame or two later;
      // start the picture that much early so both land together. Never
      // before the sound is due, never more than 400ms.
      const soonest = (at - ctx.currentTime) * 1000 - DISPLAY_LAG;
      const d = heardAt(ctx, at) - performance.now() - DISPLAY_LAG;
      delay = Math.max(0, Number.isFinite(d) ? Math.min(400, Math.max(soonest, d)) : soonest);
    }
  }
  open(node, delay);
}

function open(node: HTMLElement, d: number) {
  const html = document.documentElement;
  const app = document.getElementById("root");
  const q = <T extends Element = HTMLElement>(sel: string) => node.querySelector<T & HTMLElement>(sel);
  node.classList.add("is-opening");
  node.removeAttribute("data-cursor-label");
  // The cursor's "Enter" label goes with it.
  window.dispatchEvent(new Event("cursor-label-refresh"));

  const anim = (el: Element | null | undefined, frames: Keyframe[], o: KeyframeAnimationOptions) =>
    el?.animate(frames, { fill: "both", ...o, delay: ((o.delay as number) ?? 0) + d });

  const l = q(".wmb-l");
  const r = q(".wmb-r");
  const glint = q(".wmb-glint");

  // 0 — the hairline catches: full brightness; everything else steps back.
  anim(l, [{ opacity: 0.6 }, { opacity: 1 }], { duration: 110, easing: "ease-out" });
  anim(r, [{ opacity: 0.6 }, { opacity: 1 }], { duration: 110, easing: "ease-out" });
  anim(glint, [{ opacity: 0 }, { opacity: 0 }], { duration: 1 });
  node.querySelectorAll(".wmb-row").forEach((row) =>
    anim(row, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: 60, easing: "ease-out" })
  );

  // 110 — it opens from the centre outward.
  if (l) l.style.transformOrigin = "0% 50%";
  if (r) r.style.transformOrigin = "100% 50%";
  const unzip = { duration: 560, delay: 110, easing: "cubic-bezier(0.65, 0, 0.35, 1)" };
  anim(l, [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], unzip);
  anim(r, [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], unzip);

  // 120 — the screen parts along it.
  const split = { duration: SPLIT_MS, delay: SPLIT_AT, easing: EASE_SPLIT };
  anim(q(".wmb-top"), [{ transform: "translate3d(0, 0, 0)" }, { transform: "translate3d(0, -100%, 0)" }], split);
  anim(q(".wmb-bottom"), [{ transform: "translate3d(0, 0, 0)" }, { transform: "translate3d(0, 100%, 0)" }], split);
  // The wing lifts a touch faster than its half, and quietens as it goes.
  anim(
    q(".wmb-mark"),
    [
      { transform: "translateX(-50%) translateY(0) scale(1)", opacity: 1 },
      { transform: "translateX(-50%) translateY(-70%) scale(0.9)", opacity: 0 },
    ],
    { duration: 780, delay: SPLIT_AT, easing: "cubic-bezier(0.55, 0, 0.1, 1)" }
  );

  // Behind it, the page settles into place, and the header arrives last.
  anim(
    document.getElementById("main-content"),
    [
      { transform: "scale(1.06)", transformOrigin: "50% 40vh" },
      { transform: "scale(1)", transformOrigin: "50% 40vh" },
    ],
    { duration: 1550, delay: SPLIT_AT, easing: EASE_OUT, fill: "backwards" }
  );
  document.querySelectorAll<HTMLElement>("header[data-chrome]").forEach((el) =>
    anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 560, easing: "ease-out", fill: "backwards" })
  );

  const at = (ms: number, fn: () => void) => window.setTimeout(fn, d + ms);
  // The hero's words rise and its slideshow starts as the page comes into view.
  at(SPLIT_AT + 430, () => {
    markPreloaded();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#F5F3EF");
  });
  at(SPLIT_AT + 520, () => {
    if (app) app.inert = false;
  });
  at(SPLIT_AT + SPLIT_MS - 160, () => {
    html.classList.remove("wm-lock");
    window.__lenis?.start();
  });
  at(SPLIT_AT + SPLIT_MS + 80, () => {
    node.remove();
    html.classList.remove("wm-boot");
    phase = "done";
    window.dispatchEvent(new Event("cursor-label-refresh"));
  });
}

export const Preloader: React.FC = () => {
  const { ui } = useContent();
  const P = ui.preloader;

  // Words and sound settings follow the CMS, even while it's on screen.
  useEffect(() => {
    words = { title: P.title, corner: P.corner, enter: P.enterLabel, on: P.soundOnLabel, off: P.soundOffLabel };
    const v = Number(P.volume);
    sound = { enabled: P.sound !== false, volume: Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.7 };
    const node = document.getElementById("wm-boot");
    if (node && phase !== "done") applyWords(node);
  }, [P]);

  useEffect(() => {
    if (started) return;
    started = true;
    const node = document.getElementById("wm-boot");
    const html = document.documentElement;
    if (!node || !html.classList.contains("wm-boot")) {
      node?.remove();
      html.classList.remove("wm-boot", "wm-lock");
      phase = "done";
      markPreloaded();
      return;
    }
    run(node);
  }, []);

  return null;
};
