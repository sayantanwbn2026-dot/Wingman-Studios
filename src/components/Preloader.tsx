import React, { useEffect } from "react";
import { useContent } from "../cms/content";
import { fontsReady } from "../motion/fonts";
import { markPreloaded } from "../motion/stage";
import { outputDelay, scheduleOpening } from "../motion/openingSound";

/* The opening.

   index.html paints it (#wm-boot) before any script runs: a dark screen and
   the wing, drawn in outline, filling with light from the left. This takes
   it over once the app is running:

   1. Loading — the fill is paced to land at the CMS duration (3s), but never
      runs ahead of what the visitor will actually see first (fonts, then the
      first images on screen); it waits at 94% if those are slow, never longer
      than MAX_MS. Escape skips it.
   2. Opening — a hairline crosses the screen through the full wing, and the
      screen splits along it: the top half (with the top of the wing) lifts,
      the bottom half drops, the page settles into place behind.

   Sound: a glass tick on the cut, air as the halves part, a low chord as the
   site lands. Browsers allow sound only after a gesture, so it plays when
   the visitor tapped or pressed a key while it loaded (index.html wakes the
   audio clock in that gesture); otherwise the opening is silent. When it
   plays, the picture is timed to when the sound reaches the speakers. */

const MAX_MS = 6000;
const SPLIT_AT = 200;
const SPLIT_MS = 1250;
const EASE_SPLIT = "cubic-bezier(0.76, 0, 0.24, 1)";
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
/** About a frame and a half: from asking for a change to seeing it. */
const DISPLAY_LAG = 26;

declare global {
  interface Window {
    __wmBoot?: number;
    __wmAudio?: AudioContext;
    __wmSkip?: boolean;
    __wmOnSkip?: () => void;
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

/** A context woken by a tap can read 0 for a moment before its clock moves. */
async function clockRunning(ctx: AudioContext, timeout = 200): Promise<boolean> {
  const until = performance.now() + timeout;
  const first = ctx.currentTime;
  while (performance.now() < until) {
    if (ctx.state === "running" && ctx.currentTime > first && ctx.currentTime > 0.01) return true;
    await wait(8);
  }
  return ctx.state === "running" && ctx.currentTime > 0;
}

/** When something scheduled on the audio clock at `t` reaches the ears. */
function heardAt(ctx: AudioContext, t: number): number {
  const ts = ctx.getOutputTimestamp?.();
  const plain = performance.now() + (t - ctx.currentTime + outputDelay(ctx)) * 1000;
  const tc = ts?.contextTime ?? 0;
  const tp = ts?.performanceTime ?? 0;
  if (tc > 0 && tp > 0 && Math.abs(ctx.currentTime - tc) < 0.15) {
    const viaTs = tp + (t - tc) * 1000;
    if (Math.abs(viaTs - plain) < 120) return viaTs;
  }
  return plain;
}

let started = false;
let phase: "loading" | "opening" | "done" = "loading";
let title = "";
let sound = { enabled: true, volume: 0.7 };
let minMs = 3000;

function applyTitle(node: HTMLElement) {
  if (!title) return;
  node.setAttribute("aria-label", title);
  node.querySelectorAll<HTMLElement>(".wmb-name").forEach((n) => {
    if (n.textContent !== title) n.textContent = title;
  });
}

function run(node: HTMLElement) {
  const app = document.getElementById("root");
  if (app) app.inert = true;
  window.__lenis?.stop();
  node.style.animation = "none"; // the app is running: no failsafe needed
  if (!sound.enabled) node.setAttribute("data-sound", "off");
  applyTitle(node);

  const t0 = window.__wmBoot ?? performance.now();
  const outers = Array.from(node.querySelectorAll<HTMLElement>(".wmb-wipe"));
  const inners = Array.from(node.querySelectorAll<HTMLElement>(".wmb-wipe-in"));

  // Continue the fill from wherever its CSS animation had got to.
  let p = 0;
  const first = outers[0];
  if (first) {
    const m = /matrix\(([^)]+)\)/.exec(getComputedStyle(first).transform);
    const tx = m ? parseFloat(m[1].split(",")[4]) : -first.offsetWidth;
    p = Math.max(0, Math.min(100, 100 + (tx / (first.offsetWidth || 1)) * 100));
  }
  const paint = () => {
    const o = `translateX(${(p - 100).toFixed(3)}%)`;
    const i = `translateX(${(100 - p).toFixed(3)}%)`;
    for (const el of outers) {
      el.style.animation = "none";
      el.style.transform = o;
    }
    for (const el of inners) {
      el.style.animation = "none";
      el.style.transform = i;
    }
  };
  paint();

  let ready = false;
  void Promise.race([
    (async () => {
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      await Promise.all([fontsReady(), ...firstScreenMedia().map(mediaReady)]);
    })(),
    wait(Math.max(0, MAX_MS - (performance.now() - t0))),
  ]).then(() => {
    ready = true;
  });

  window.__wmOnSkip = () => {
    if (phase !== "loading") return;
    p = 100;
    paint();
    void go(node);
  };
  if (window.__wmSkip) window.__wmOnSkip();

  const tick = (now: number) => {
    if (phase !== "loading") return;
    const t = now - t0;
    // Paced to land at the set duration, easing in to the finish.
    const x = Math.min(1, Math.max(0, (t - 250) / Math.max(400, minMs - 250)));
    const paced = 100 * (1 - Math.pow(1 - x, 2.2));
    const cap = ready ? 100 : 94;
    p = Math.max(p, Math.min(cap, paced));
    if (ready && t >= minMs) p = Math.min(100, p + 1.5);
    paint();
    if (p >= 100 && ready && t >= minMs) {
      void go(node);
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

async function go(node: HTMLElement) {
  if (phase !== "loading") return;
  phase = "opening";
  window.__wmOnSkip = undefined;
  try {
    sessionStorage.setItem("wingman_preloader_seen", "1");
    localStorage.setItem("wingman_entered", String(Date.now()));
  } catch {
    /* private mode: it simply shows again next time */
  }

  let delay = 0;
  let ctx = sound.enabled ? window.__wmAudio : undefined;
  // Someone who has already tapped this page may hear it without a fresh
  // gesture; nobody is ever asked for one.
  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  if (!ctx && sound.enabled && activation?.hasBeenActive) {
    try {
      const A = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (A) ctx = window.__wmAudio = new A({ latencyHint: "interactive" });
    } catch {
      /* no sound, then */
    }
  }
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
      const soonest = (at - ctx.currentTime) * 1000 - DISPLAY_LAG;
      const d = heardAt(ctx, at) - performance.now() - DISPLAY_LAG;
      delay = Math.max(0, Number.isFinite(d) ? Math.min(400, Math.max(soonest, d)) : soonest);
      const c = ctx;
      window.setTimeout(() => {
        void c.close().catch(() => undefined);
        if (window.__wmAudio === c) window.__wmAudio = undefined;
      }, 5500);
    }
  }
  open(node, delay);
}

function open(node: HTMLElement, d: number) {
  const html = document.documentElement;
  const app = document.getElementById("root");
  const q = (sel: string) => node.querySelector<HTMLElement>(sel);
  const anim = (el: Element | null | undefined, frames: Keyframe[], o: KeyframeAnimationOptions) =>
    el?.animate(frames, { fill: "both", ...o, delay: ((o.delay as number) ?? 0) + d });

  const l = q(".wmb-l");
  const r = q(".wmb-r");

  // 0 — the cut: a hairline crosses the screen from the centre outward.
  const cross = { duration: 260, easing: EASE_OUT };
  anim(l, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], cross);
  anim(r, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], cross);
  node.querySelectorAll(".wmb-name").forEach((n) => anim(n, [{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: "ease-out" }));

  // 200 — the screen splits along it, carrying each half of the wing away.
  const split = { duration: SPLIT_MS, delay: SPLIT_AT, easing: EASE_SPLIT };
  anim(q(".wmb-top"), [{ transform: "translate3d(0, 0, 0)" }, { transform: "translate3d(0, -100%, 0)" }], split);
  anim(q(".wmb-bottom"), [{ transform: "translate3d(0, 0, 0)" }, { transform: "translate3d(0, 100%, 0)" }], split);
  // …and the line itself parts, each side running out to its edge.
  const part: KeyframeAnimationOptions = { duration: 620, delay: SPLIT_AT + 40, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" };
  anim(l, [{ transformOrigin: "0% 50%", transform: "scaleX(1)" }, { transformOrigin: "0% 50%", transform: "scaleX(0)" }], part);
  anim(r, [{ transformOrigin: "100% 50%", transform: "scaleX(1)" }, { transformOrigin: "100% 50%", transform: "scaleX(0)" }], part);

  // The strip kept for the scrollbar sits outside the halves, so it is
  // painted by the page itself: it fades from dark to light as they part.
  const edge = anim(html, [{ backgroundColor: "#0D0D0C" }, { backgroundColor: "#F5F3EF" }], {
    duration: SPLIT_MS * 0.55,
    delay: SPLIT_AT + 120,
    easing: "ease-in-out",
  });

  // Behind it, the page settles into place; the header arrives last.
  anim(
    document.getElementById("main-content"),
    [
      { transform: "scale(1.06)", transformOrigin: "50% 40vh" },
      { transform: "scale(1)", transformOrigin: "50% 40vh" },
    ],
    { duration: 1600, delay: SPLIT_AT, easing: EASE_OUT, fill: "backwards" }
  );
  document.querySelectorAll<HTMLElement>("header[data-chrome]").forEach((el) =>
    anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 620, easing: "ease-out", fill: "backwards" })
  );

  const at = (ms: number, fn: () => void) => window.setTimeout(fn, d + ms);
  at(SPLIT_AT + 420, () => {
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
    edge?.cancel();
    phase = "done";
  });
}

export const Preloader: React.FC = () => {
  const { ui, settings } = useContent();
  const P = ui.preloader as { title?: string; duration?: number; sound?: boolean; volume?: number };

  // Words and sound follow the CMS, even while it's on screen.
  useEffect(() => {
    title = P.title || settings.studioName;
    const v = Number(P.volume);
    sound = { enabled: P.sound !== false, volume: Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.7 };
    const secs = Number(P.duration);
    minMs = (Number.isFinite(secs) && secs > 0 ? Math.min(8, secs) : 3) * 1000;
    const node = document.getElementById("wm-boot");
    if (node && phase === "loading") applyTitle(node);
  }, [P, settings.studioName]);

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
