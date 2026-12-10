import { useSyncExternalStore } from "react";
import { MEDIA_BUCKET } from "../cms/config";
import { SEED_DOCS, type DocKey, type Docs } from "../cms/seed";
import { SEED_PROJECTS } from "../cms/seed/projects";
import type { Project } from "../cms/types";
import { mergeDoc } from "../cms/content";
import { supabase } from "./supabase";

/* The CMS's working copy of the site. Everything is loaded once at sign-in;
   each document and project keeps a saved copy and a draft, so the editor
   can see what's unsaved, discard it, or save it. */

export interface ProjectRow {
  id: string;
  slug: string;
  sort: number;
  published: boolean;
  data: Project;
  updated_at?: string;
}

interface DocState {
  saved: unknown;
  draft: unknown;
  updatedAt?: string;
  exists: boolean;
}

interface State {
  ready: boolean;
  error: string | null;
  docs: Record<string, DocState>;
  projects: ProjectRow[];
  savedProjects: Record<string, string>; // id -> JSON of saved row
}

let state: State = { ready: false, error: null, docs: {}, projects: [], savedProjects: {} };
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};
export const useStore = <T,>(pick: (s: State) => T) =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => pick(state),
    () => pick(state)
  );
export const getState = () => state;
/** Listen for any change to the working copy (used by the draft backup). */
export const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

const json = (v: unknown) => JSON.stringify(v);
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const rowKey = (r: ProjectRow) => json({ slug: r.slug, published: r.published, data: r.data });

function need() {
  if (!supabase) throw new Error("The CMS isn't connected to Supabase yet.");
  return supabase;
}

/* Load ----------------------------------------------------------------- */
export async function loadAll() {
  const sb = need();
  const [d, p] = await Promise.all([
    sb.from("site_documents").select("key,data,updated_at"),
    sb.from("projects").select("id,slug,sort,published,data,updated_at").order("sort", { ascending: true }),
  ]);
  if (d.error) throw d.error;
  if (p.error) throw p.error;
  const docs: Record<string, DocState> = {};
  for (const key of Object.keys(SEED_DOCS) as DocKey[]) {
    const row = d.data?.find((r) => r.key === key);
    const value = row ? mergeDoc(key, SEED_DOCS[key], row.data) : clone(SEED_DOCS[key]);
    docs[key] = { saved: value, draft: clone(value), updatedAt: row?.updated_at, exists: Boolean(row) };
  }
  const projects = (p.data ?? []).map((r) => ({ ...r, data: { ...(r.data as Project), slug: r.slug } })) as ProjectRow[];
  const savedProjects: Record<string, string> = {};
  for (const r of projects) savedProjects[r.id] = rowKey(r);
  set({ ready: true, error: null, docs, projects: clone(projects), savedProjects });
}

/** First run: write the seed for anything that isn't in the database yet. */
export async function seedMissing() {
  const sb = need();
  const missing = (Object.keys(SEED_DOCS) as DocKey[]).filter((k) => !state.docs[k]?.exists);
  if (missing.length) {
    const { error } = await sb.from("site_documents").insert(missing.map((key) => ({ key, data: SEED_DOCS[key] })));
    if (error) throw error;
  }
  if (!state.projects.length) {
    const { error } = await sb
      .from("projects")
      .insert(SEED_PROJECTS.map((pr, i) => ({ slug: pr.slug, sort: i, published: true, data: pr })));
    if (error) throw error;
  }
  await loadAll();
  return missing.length;
}

/* Documents -------------------------------------------------------------- */
export const docDraft = <K extends DocKey>(key: K) => state.docs[key]?.draft as Docs[K];
export const isDocDirty = (key: string) => {
  const d = state.docs[key];
  return d ? json(d.saved) !== json(d.draft) : false;
};

export function setDocDraft(key: string, draft: unknown) {
  const d = state.docs[key];
  if (!d) return;
  set({ docs: { ...state.docs, [key]: { ...d, draft } } });
}

export function discardDoc(key: string) {
  const d = state.docs[key];
  if (!d) return;
  set({ docs: { ...state.docs, [key]: { ...d, draft: clone(d.saved) } } });
}

export function resetDocToSeed(key: DocKey) {
  setDocDraft(key, clone(SEED_DOCS[key]));
}

export async function saveDoc(key: string, opts: { force?: boolean } = {}) {
  const sb = need();
  const d = state.docs[key];
  if (!d) return;
  if (!opts.force && d.exists) {
    const { data: now } = await sb.from("site_documents").select("updated_at").eq("key", key).maybeSingle();
    if (now?.updated_at && d.updatedAt && now.updated_at !== d.updatedAt) {
      throw new ConflictError();
    }
  }
  const { data, error } = await sb
    .from("site_documents")
    .upsert({ key, data: d.draft })
    .select("updated_at")
    .single();
  if (error) throw error;
  set({ docs: { ...state.docs, [key]: { saved: clone(d.draft), draft: d.draft, updatedAt: data?.updated_at, exists: true } } });
}

export class ConflictError extends Error {
  constructor() {
    super("Someone else saved this since you opened it.");
  }
}

/* Projects -------------------------------------------------------------- */
export const isProjectDirty = (id: string) => {
  const r = state.projects.find((p) => p.id === id);
  return r ? state.savedProjects[id] !== rowKey(r) : false;
};
export const anyDirty = () =>
  Object.keys(state.docs).some(isDocDirty) || state.projects.some((p) => isProjectDirty(p.id) || !state.savedProjects[p.id]);

export function setProjectDraft(id: string, patch: Partial<ProjectRow>) {
  set({ projects: state.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
}

export function discardProject(id: string) {
  const saved = state.savedProjects[id];
  if (!saved) return;
  const s = JSON.parse(saved) as Pick<ProjectRow, "slug" | "published" | "data">;
  setProjectDraft(id, s);
}

export async function saveProject(id: string) {
  const sb = need();
  const r = state.projects.find((p) => p.id === id);
  if (!r) return;
  const data = { ...r.data, slug: r.slug };
  const { data: row, error } = await sb
    .from("projects")
    .upsert({ id: r.id, slug: r.slug, sort: r.sort, published: r.published, data })
    .select("id,slug,sort,published,data,updated_at")
    .single();
  if (error) {
    if (/duplicate key|unique/i.test(error.message)) throw new Error(`Another project already uses the address /work/${r.slug}.`);
    if (/check constraint/i.test(error.message)) throw new Error("The address can only use lower-case letters, numbers and single dashes.");
    throw error;
  }
  const saved = { ...(row as ProjectRow), data: { ...(row.data as Project), slug: row.slug } };
  set({
    projects: state.projects.map((p) => (p.id === id ? saved : p)),
    savedProjects: { ...state.savedProjects, [id]: rowKey(saved) },
  });
}

/** Publish or unpublish without touching any other unsaved changes. */
export async function setPublished(id: string, published: boolean) {
  const sb = need();
  const { error } = await sb.from("projects").update({ published }).eq("id", id);
  if (error) throw error;
  const saved = state.savedProjects[id] ? (JSON.parse(state.savedProjects[id]) as Pick<ProjectRow, "slug" | "published" | "data">) : null;
  set({
    projects: state.projects.map((p) => (p.id === id ? { ...p, published } : p)),
    savedProjects: saved ? { ...state.savedProjects, [id]: json({ ...saved, published }) } : state.savedProjects,
  });
}

export async function createProject(base: Project): Promise<string> {
  const sb = need();
  const sort = state.projects.length ? Math.max(...state.projects.map((p) => p.sort)) + 1 : 0;
  let slug = base.slug;
  let n = 2;
  while (state.projects.some((p) => p.slug === slug)) slug = `${base.slug}-${n++}`;
  const { data: row, error } = await sb
    .from("projects")
    .insert({ slug, sort, published: false, data: { ...base, slug } })
    .select("id,slug,sort,published,data,updated_at")
    .single();
  if (error) throw error;
  const saved = row as ProjectRow;
  set({ projects: [...state.projects, saved], savedProjects: { ...state.savedProjects, [saved.id]: rowKey(saved) } });
  return saved.id;
}

export async function deleteProject(id: string) {
  const sb = need();
  const { error } = await sb.from("projects").delete().eq("id", id);
  if (error) throw error;
  const savedProjects = { ...state.savedProjects };
  delete savedProjects[id];
  set({ projects: state.projects.filter((p) => p.id !== id), savedProjects });
}

/** Save a new order (all rows' sort values). */
export async function reorderProjects(ids: string[]) {
  const sb = need();
  const next = ids.map((id, i) => ({ ...state.projects.find((p) => p.id === id)!, sort: i }));
  set({ projects: next });
  for (const r of next) {
    const { error } = await sb.from("projects").update({ sort: r.sort }).eq("id", r.id);
    if (error) throw error;
  }
  const savedProjects = { ...state.savedProjects };
  for (const r of next) {
    if (savedProjects[r.id]) savedProjects[r.id] = rowKey({ ...(JSON.parse(savedProjects[r.id]) as ProjectRow), sort: r.sort, id: r.id });
  }
  set({ savedProjects });
}

/* History --------------------------------------------------------------- */
export interface Version {
  id: number;
  data: unknown;
  published: boolean | null;
  slug: string | null;
  created_at: string;
}
export async function listVersions(kind: "document" | "project", ref: string): Promise<Version[]> {
  const sb = need();
  const { data, error } = await sb
    .from("content_versions")
    .select("id,data,published,slug,created_at")
    .eq("kind", kind)
    .eq("ref", ref)
    .order("created_at", { ascending: false })
    .limit(40);
  if (error) throw error;
  return (data ?? []) as Version[];
}

/* Media ----------------------------------------------------------------- */
export interface MediaFile {
  name: string;
  path: string;
  url: string;
  size: number;
  type: string;
  created: string;
}

export async function listMedia(): Promise<MediaFile[]> {
  const sb = need();
  const { data, error } = await sb.storage.from(MEDIA_BUCKET).list("uploads", { limit: 1000, sortBy: { column: "created_at", order: "desc" } });
  if (error) throw error;
  return (data ?? [])
    .filter((f) => f.id)
    .map((f) => {
      const path = `uploads/${f.name}`;
      return {
        name: f.name,
        path,
        url: sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl,
        size: (f.metadata?.size as number) ?? 0,
        type: (f.metadata?.mimetype as string) ?? "",
        created: f.created_at ?? "",
      };
    });
}

/** Large photos are scaled to 2400px and stored as WebP so pages stay fast. */
async function shrinkImage(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) return file;
  const max = 2400;
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  if (scale === 1 && file.size < 900_000) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", 0.86));
  return blob && blob.size < file.size ? blob : file;
}

const safeName = (name: string) =>
  name
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "file";

/* What a file really is, read from its first bytes, not its name or the type
   the browser guessed from the name. Only these kinds can be uploaded. */
const KINDS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/svg+xml": "svg",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "application/pdf": "pdf",
};

async function sniffType(file: Blob): Promise<string | null> {
  const b = new Uint8Array(await file.slice(0, 64).arrayBuffer());
  const at = (i: number, ...v: number[]) => v.every((x, k) => b[i + k] === x);
  const ascii = (i: number, t: string) => at(i, ...[...t].map((c) => c.charCodeAt(0)));
  if (at(0, 0xff, 0xd8, 0xff)) return "image/jpeg";
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "image/png";
  if (ascii(0, "RIFF") && ascii(8, "WEBP")) return "image/webp";
  if (ascii(0, "GIF87a") || ascii(0, "GIF89a")) return "image/gif";
  if (ascii(4, "ftyp")) {
    const brand = String.fromCharCode(...b.slice(8, 12));
    if (/^avi[fs]$/.test(brand)) return "image/avif";
    if (/^(hei[cx]|hev[cx]|mif1|msf1)$/.test(brand)) return null; // iPhone HEIC photos
    if (brand === "qt  ") return null; // QuickTime .mov
    return "video/mp4";
  }
  if (at(0, 0x1a, 0x45, 0xdf, 0xa3)) return "video/webm";
  if (ascii(0, "%PDF-")) return "application/pdf";
  const head = new TextDecoder().decode(await file.slice(0, 2048).arrayBuffer()).replace(/^\uFEFF/, "").trimStart();
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(head)) return "image/svg+xml";
  return null;
}

/* SVGs are drawings written as code: refuse any that carry scripts, event
   handlers or embedded pages. */
async function svgIsSafe(file: Blob): Promise<boolean> {
  const text = await file.text();
  return !/<script|<foreignObject|<iframe|<embed|<object|\son[a-z]+\s*=|javascript:|data:text\/html/i.test(text);
}

export async function uploadMedia(file: File): Promise<MediaFile> {
  const sb = need();
  const real = await sniffType(file);
  if (!real || !KINDS[real]) {
    throw new Error("That file type can't be uploaded. Use JPG, PNG, WebP, GIF, AVIF or SVG images, MP4 or WebM video, or PDF.");
  }
  if (real === "image/svg+xml" && !(await svgIsSafe(file))) {
    throw new Error("That SVG contains scripts or embedded content, so it can't be used. Export it again as a plain drawing, or use PNG.");
  }
  const typed = file.type === real ? file : new File([file], file.name, { type: real });
  const body = await shrinkImage(typed);
  const type = body.type || real;
  const ext = KINDS[type] ?? KINDS[real];
  const path = `uploads/${Date.now().toString(36)}-${safeName(file.name)}.${ext}`;
  const { error } = await sb.storage.from(MEDIA_BUCKET).upload(path, body, { contentType: type, upsert: false, cacheControl: "31536000" });
  if (error) {
    if (/maximum allowed size|too large|413/i.test(error.message)) throw new Error("That file is too large (50 MB is the limit).");
    throw error;
  }
  return {
    name: path.split("/").pop()!,
    path,
    url: sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl,
    size: body.size,
    type,
    created: new Date().toISOString(),
  };
}

export async function deleteMedia(path: string) {
  const sb = need();
  const { error } = await sb.storage.from(MEDIA_BUCKET).remove([path]);
  if (error) throw error;
}

/* Editors --------------------------------------------------------------- */
export async function listEditors(): Promise<{ user_id: string; email: string; created_at: string }[]> {
  const sb = need();
  const { data, error } = await sb.rpc("list_cms_admins");
  if (error) throw error;
  return data ?? [];
}
export async function addEditor(email: string): Promise<string> {
  const sb = need();
  const { data, error } = await sb.rpc("add_cms_admin", { p_email: email });
  if (error) throw error;
  return data as string;
}
export async function removeEditor(id: string): Promise<string> {
  const sb = need();
  const { data, error } = await sb.rpc("remove_cms_admin", { p_user: id });
  if (error) throw error;
  return data as string;
}

/* Everything, as the site would see it — for the live preview. */
export function previewContent() {
  const docs: Record<string, unknown> = {};
  for (const [k, d] of Object.entries(state.docs)) docs[k] = d.draft;
  const projects = state.projects
    .filter((p) => p.published)
    .sort((a, b) => a.sort - b.sort)
    .map((p) => ({ ...p.data, slug: p.slug }));
  return { docs, projects };
}

/** Every image URL used anywhere in the content (for re-use in the picker). */
export function imagesInUse(): string[] {
  const found = new Set<string>();
  const walk = (v: unknown, key = "") => {
    if (typeof v === "string") {
      if (/^(https?:)?\/.+\.(jpe?g|png|webp|gif|avif|svg)(\?|$)/i.test(v) || (/framerusercontent\.com\/images\//.test(v) && !/\.mp4/.test(v))) found.add(v);
      return;
    }
    if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === "object") Object.entries(v).forEach(([k, x]) => walk(x, k));
  };
  Object.values(state.docs).forEach((d) => walk(d.draft));
  state.projects.forEach((p) => walk(p.data));
  return [...found];
}
