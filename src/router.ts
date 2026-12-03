import { useSyncExternalStore, type MouseEvent } from "react";

import { normalisePath, routeMeta } from "./routes";

/* A deliberately small router. Paths live in the History API, the current
   one is held in a tiny external store, and every page change runs through
   the curtain in PageTransition so the swap is never seen half-rendered.
   Which page a path shows is decided in routes.ts. */

export type PagePath = string;

export type TransitionPhase = "idle" | "cover" | "reveal";

type State = { path: PagePath; phase: TransitionPhase; to: PagePath };

const normalise = normalisePath;

let state: State = {
  path: typeof window === "undefined" ? "/" : normalise(window.location.pathname),
  phase: "idle",
  to: "/",
};
const listeners = new Set<() => void>();

const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const usePath = () => useSyncExternalStore(subscribe, () => state.path, () => state.path);
export const useTransitionState = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => state
  );

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
const nextFrames = () =>
  new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Curtain timings. Feedback starts on the click itself (well inside the
   400ms Doherty threshold); the swap happens under full cover. */
export const COVER_MS = 520;
export const REVEAL_MS = 640;

function jumpTo(targetId?: string, y?: number) {
  const lenis = window.__lenis;
  const el = targetId ? document.getElementById(targetId) : null;
  if (y !== undefined) {
    // Back/forward: return to where the reader was on that page.
    if (lenis) {
      lenis.resize();
      lenis.scrollTo(y, { immediate: true, force: true });
    } else window.scrollTo(0, y);
    return;
  }
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(el ?? 0, { immediate: true, force: true });
  } else if (el) {
    el.scrollIntoView({ block: "start" });
  } else {
    window.scrollTo(0, 0);
  }
}

let busy = false;

async function swap(to: PagePath, targetId: string | undefined, push: boolean, restoreY?: number) {
  if (busy) return;
  busy = true;
  const leavingY = window.scrollY;
  const reduced = prefersReducedMotion();
  try {
    if (!reduced) {
      set({ phase: "cover", to });
      await wait(COVER_MS);
    }
    if (push) {
      // Remember where we were on the page we're leaving, for the back button.
      window.history.replaceState({ ...(window.history.state ?? {}), y: leavingY }, "");
      window.history.pushState({ targetId }, "", to + (targetId ? `#${targetId}` : ""));
    }
    set({ path: to });
    document.title = routeMeta(to).title;
    await nextFrames();
    jumpTo(targetId, restoreY);
    if (restoreY !== undefined) {
      // Lazy sections may still be settling their height; land again once
      // they have.
      await wait(120);
      jumpTo(undefined, restoreY);
    }
    await nextFrames();
    if (!reduced) {
      set({ phase: "reveal" });
      await wait(REVEAL_MS);
    }
  } finally {
    set({ phase: "idle" });
    busy = false;
  }
}

/** Go to a page, optionally landing on a section of it. On the same page this
 *  is just a smooth scroll; across pages it runs the curtain. */
export function navigate(rawTo: PagePath, targetId?: string) {
  const to = normalise(rawTo);
  if (to === state.path) {
    const lenis = window.__lenis;
    const el = targetId ? document.getElementById(targetId) : null;
    if (lenis && !prefersReducedMotion()) lenis.scrollTo(el ?? 0);
    else if (el) el.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
    if (targetId) window.history.replaceState(null, "", `${to}#${targetId}`);
    return;
  }
  void swap(to, targetId, true);
}

/** Props for an <a> that routes in-app but stays a real link (new tab, copy). */
export function linkProps(to: PagePath, targetId?: string, after?: () => void) {
  return {
    href: to + (targetId ? `#${targetId}` : ""),
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      after?.();
      navigate(to, targetId);
    },
  };
}

if (typeof window !== "undefined") {
  window.history.scrollRestoration = "manual";
  window.addEventListener("popstate", (e) => {
    const to = normalise(window.location.pathname);
    const targetId = window.location.hash.slice(1) || undefined;
    const y = typeof e.state?.y === "number" ? (e.state.y as number) : undefined;
    if (to !== state.path) void swap(to, y === undefined ? targetId : undefined, false, y);
  });
}
