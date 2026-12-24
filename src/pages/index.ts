import { useEffect, useState, type ComponentType } from "react";
import { onPageScroll } from "../motion/scroll";
import { normalisePath, resolve, type Route } from "../routes";

/* Each page is its own small file, fetched when it is needed: a visitor to the
   home page doesn't wait for (or make their phone read) the contact form. The
   page someone is heading for starts loading as they touch the link, and once
   the first page has settled the rest follow quietly in the background, so
   moving around the site never waits. */

type Kind = Route["kind"];
type Page = ComponentType<{ slug: string; doc: "privacy" | "terms" }>;

const files: Record<Kind, () => Promise<ComponentType<never>>> = {
  home: () => import("./HomePage").then((m) => m.HomePage),
  work: () => import("./WorkPage").then((m) => m.WorkPage),
  case: () => import("./CaseStudyPage").then((m) => m.CaseStudyPage),
  services: () => import("./ServicesPage").then((m) => m.ServicesPage),
  about: () => import("./AboutPage").then((m) => m.AboutPage),
  contact: () => import("./ContactPage").then((m) => m.ContactPage),
  legal: () => import("./LegalPage").then((m) => m.LegalPage),
  notfound: () => import("./NotFoundPage").then((m) => m.NotFoundPage),
};

const ready: Partial<Record<Kind, Page>> = {};
const loading: Partial<Record<Kind, Promise<void>>> = {};

export function loadPage(kind: Kind): Promise<void> {
  if (ready[kind]) return Promise.resolve();
  return (loading[kind] ??= files[kind]()
    .then((C) => {
      ready[kind] = C as unknown as Page;
    })
    .catch((e) => {
      delete loading[kind]; // so the next try starts afresh
      throw e;
    }));
}

/** The page file a path needs. A case study counts as one before its project
 *  is known (it may only exist in the live content). */
export function kindOf(path: string): Kind {
  const slug = normalisePath(path).match(/^\/work\/([a-z0-9-]+)$/)?.[1];
  return resolve(path, slug ? [slug] : []).kind;
}

/** The page component, or null for the moment it takes to arrive. */
export function usePage(kind: Kind): Page | null {
  const [, again] = useState(0);
  useEffect(() => {
    if (ready[kind]) return;
    let gone = false;
    let tries = 0;
    const go = () =>
      loadPage(kind).then(
        () => !gone && again((n) => n + 1),
        () => {
          if (!gone && ++tries < 4) window.setTimeout(go, 1200 * tries);
        }
      );
    void go();
    return () => {
      gone = true;
    };
  }, [kind]);
  return ready[kind] ?? null;
}

/** Fetches the other pages one at a time, while nothing else is going on. */
export function loadRestWhenIdle(extra: (() => Promise<unknown>)[] = []) {
  const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (net?.saveData || /2g/.test(net?.effectiveType ?? "")) return;
  const queue: (() => Promise<unknown>)[] = [
    ...(["work", "case", "contact", "services", "about", "home", "legal"] as Kind[]).map((k) => () => loadPage(k)),
    ...extra,
  ];
  // Safari has no requestIdleCallback; a short pause does there.
  const whenIdle = window.requestIdleCallback as typeof window.requestIdleCallback | undefined;
  const idle = (cb: () => void) => void (whenIdle ? whenIdle(cb, { timeout: 4000 }) : window.setTimeout(cb, 300));
  // Never under a moving thumb: a file is read the moment it lands, and on a
  // slow phone that can cost a frame. It waits for the scroll to rest.
  let moved = 0;
  const stop = onPageScroll(() => void (moved = performance.now()));
  const next = () => {
    if (!queue.length) return stop();
    const since = performance.now() - moved;
    if (moved && since < 900) return void window.setTimeout(next, 950 - since);
    idle(() => {
      if (moved && performance.now() - moved < 900) return next();
      void queue.shift()!().catch(() => undefined).then(next);
    });
  };
  next();
}
