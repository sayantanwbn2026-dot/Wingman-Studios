import { useSyncExternalStore } from "react";
import type { Project } from "../cms/types";
import { getState, isDocDirty, isProjectDirty, setDocDraft, setProjectDraft, subscribe } from "./store";

/* Unsaved work survives a crash, a closed tab, a dead battery or an expired
   sign-in: every draft is copied to this browser as you type. Next time the
   CMS opens (same browser, same editor) it offers to bring them back. */

const KEY = "wingman_cms_drafts_v1";

interface DocBackup {
  draft: unknown;
  /** When the saved version it started from was saved. */
  base?: string;
}
interface ProjectBackup {
  slug: string;
  data: Project;
  base?: string;
}
export interface Backup {
  email: string;
  at: number;
  docs: Record<string, DocBackup>;
  projects: Record<string, ProjectBackup>;
}

let recovery: Backup | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const useRecovery = () =>
  useSyncExternalStore(
    (l) => {
      subs.add(l);
      return () => {
        subs.delete(l);
      };
    },
    () => recovery,
    () => null
  );

const read = (): Backup | null => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Backup) : null;
  } catch {
    return null;
  }
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Call once the content has loaded: keeps the drafts left from last time
 *  that still differ from what's saved, then starts backing up. */
export function startBackup(email: string) {
  const s = getState();
  const old = read();
  if (old && old.email === email) {
    const docs: Backup["docs"] = {};
    for (const [k, d] of Object.entries(old.docs ?? {})) if (s.docs[k] && !same(s.docs[k].saved, d.draft)) docs[k] = d;
    const projects: Backup["projects"] = {};
    for (const [id, p] of Object.entries(old.projects ?? {})) {
      const row = s.projects.find((r) => r.id === id);
      if (row && !(same(row.data, p.data) && row.slug === p.slug)) projects[id] = p;
    }
    recovery = Object.keys(docs).length || Object.keys(projects).length ? { ...old, docs, projects } : null;
    emit();
  }

  let t = 0;
  const write = () => {
    const st = getState();
    const b: Backup = { email, at: Date.now(), docs: {}, projects: {} };
    // Keep last session's drafts until the editor restores or discards them.
    if (recovery) {
      Object.assign(b.docs, recovery.docs);
      Object.assign(b.projects, recovery.projects);
    }
    for (const k of Object.keys(st.docs)) if (isDocDirty(k)) b.docs[k] = { draft: st.docs[k].draft, base: st.docs[k].updatedAt };
    for (const p of st.projects) if (isProjectDirty(p.id)) b.projects[p.id] = { slug: p.slug, data: p.data, base: p.updated_at };
    try {
      if (Object.keys(b.docs).length || Object.keys(b.projects).length) localStorage.setItem(KEY, JSON.stringify(b));
      else localStorage.removeItem(KEY);
    } catch {
      /* storage full or blocked: nothing to do */
    }
  };
  const unsub = subscribe(() => {
    window.clearTimeout(t);
    t = window.setTimeout(write, 400);
  });
  // Flush on the way out, so the last keystrokes are kept too.
  const flush = () => {
    window.clearTimeout(t);
    write();
  };
  window.addEventListener("pagehide", flush);
  return () => {
    unsub();
    window.removeEventListener("pagehide", flush);
  };
}

/** What the kept drafts cover, for the banner. */
export function recoveryItems(b: Backup) {
  const s = getState();
  return [
    ...Object.keys(b.docs).map((k) => ({ kind: "doc" as const, ref: k, changedSince: Boolean(b.docs[k].base && s.docs[k]?.updatedAt && b.docs[k].base !== s.docs[k].updatedAt) })),
    ...Object.keys(b.projects).map((id) => {
      const row = s.projects.find((r) => r.id === id);
      return { kind: "project" as const, ref: id, changedSince: Boolean(b.projects[id].base && row?.updated_at && b.projects[id].base !== row.updated_at) };
    }),
  ];
}

export function restoreRecovery() {
  if (!recovery) return 0;
  const s = getState();
  let n = 0;
  for (const [k, d] of Object.entries(recovery.docs)) if (s.docs[k]) (setDocDraft(k, d.draft), n++);
  for (const [id, p] of Object.entries(recovery.projects)) if (s.projects.some((r) => r.id === id)) (setProjectDraft(id, { slug: p.slug, data: p.data }), n++);
  recovery = null;
  emit();
  return n;
}

export function dropRecovery() {
  recovery = null;
  emit();
  // Rewrite the backup without the old drafts.
  const s = getState();
  const anyDirty = Object.keys(s.docs).some(isDocDirty) || s.projects.some((p) => isProjectDirty(p.id));
  if (!anyDirty) {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  } else setDocDraft(Object.keys(s.docs)[0], s.docs[Object.keys(s.docs)[0]].draft); // nudge a rewrite
}
