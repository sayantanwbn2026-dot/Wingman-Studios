import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CMS_ENABLED, SUPABASE_ANON_KEY, SUPABASE_URL } from "./config";
import { SEED_DOCS, type Docs } from "./seed";
import { SEED_PROJECTS } from "./seed/projects";
import type { Project } from "./types";
import { SNAPSHOT } from "./snapshot";

/* Everything the site shows comes through here.

   - First paint uses the last content this browser saw (localStorage), or on
     a first visit the live content as it was at build time (snapshot.ts), or
     failing both the built-in seed — so pages never wait on the network, and
     a first visit doesn't flash the seed before the real projects.
   - The live content is fetched from Supabase straight away and swapped in.
   - Inside the CMS's preview pane (?cms-preview), the CMS posts its unsaved
     draft here and the page re-renders with it as you type. */

export type SiteContent = Docs & { projects: Project[] };

const CACHE_KEY = "wingman_content_v1";

import { mergeDeep, mergeDoc } from "./merge";
export { mergeDeep, mergeDoc };

export interface RemoteContent {
  docs: Partial<Record<keyof Docs, unknown>>;
  projects: Project[] | null;
}

export function buildContent(remote: RemoteContent | null): SiteContent {
  const docs = { ...SEED_DOCS } as Docs;
  if (remote) {
    for (const k of Object.keys(SEED_DOCS) as (keyof Docs)[]) {
      if (remote.docs[k] !== undefined) (docs as Record<string, unknown>)[k] = mergeDoc(k, SEED_DOCS[k], remote.docs[k]);
    }
  }
  const projects = remote?.projects?.length ? remote.projects : SEED_PROJECTS;
  return { ...docs, projects };
}

async function fetchRemote(signal?: AbortSignal): Promise<RemoteContent> {
  const headers = { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` };
  const [d, p] = await Promise.all([
    fetch(`${SUPABASE_URL}/rest/v1/site_documents?select=key,data`, { headers, signal }),
    fetch(`${SUPABASE_URL}/rest/v1/projects?select=slug,data&published=eq.true&order=sort.asc`, { headers, signal }),
  ]);
  if (!d.ok || !p.ok) throw new Error(`content ${d.status}/${p.status}`);
  const rows = (await d.json()) as { key: string; data: unknown }[];
  const prow = (await p.json()) as { slug: string; data: Project }[];
  const docs: RemoteContent["docs"] = {};
  for (const r of rows) (docs as Record<string, unknown>)[r.key] = r.data;
  return { docs, projects: prow.map((r) => ({ ...r.data, slug: r.slug })) };
}

function readCache(): RemoteContent | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as RemoteContent) : null;
  } catch {
    return null;
  }
}

function writeCache(r: RemoteContent) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(r));
  } catch {
    /* storage full or blocked: fine, we just fetch next time */
  }
}

const ContentContext = createContext<SiteContent>(buildContent(SNAPSHOT));

const inPreview = () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("cms-preview");

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const preview = inPreview();
  const [remote, setRemote] = useState<RemoteContent | null>(() =>
    typeof window === "undefined" || preview ? null : (readCache() ?? SNAPSHOT)
  );

  // Live content.
  useEffect(() => {
    if (!CMS_ENABLED || preview) return;
    const ctl = new AbortController();
    fetchRemote(ctl.signal)
      .then((r) => {
        // Usually what this browser already has: then there is nothing to
        // redraw. (Swapping in an equal copy rebuilt the whole page.)
        setRemote((was) => (was && JSON.stringify(was) === JSON.stringify(r) ? was : r));
        writeCache(r);
      })
      .catch(() => undefined);
    return () => ctl.abort();
  }, [preview]);

  // Draft content from the CMS preview pane (same origin only).
  useEffect(() => {
    if (!preview) return;
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const m = e.data as { type?: string; content?: RemoteContent; id?: string };
      if (m?.type === "wingman:preview" && m.content) setRemote(m.content);
      if (m?.type === "wingman:scroll" && m.id) {
        const el = document.getElementById(m.id);
        if (!el) return;
        const lenis = (window as unknown as { __lenis?: { scrollTo: (t: Element, o: object) => void } }).__lenis;
        if (lenis) lenis.scrollTo(el, { offset: -40, duration: 0.9 });
        else el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    window.addEventListener("message", onMsg);
    window.parent?.postMessage({ type: "wingman:preview-ready" }, window.location.origin);
    return () => window.removeEventListener("message", onMsg);
  }, [preview]);

  const value = useMemo(() => buildContent(remote), [remote]);
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
};

/** The whole content tree. */
export const useContent = () => useContext(ContentContext);

/** Published projects, in the order set in the CMS. */
export const useProjects = () => useContext(ContentContext).projects;
