import type { DocKey } from "../cms/seed";
import type { Project } from "../cms/types";
import { DOCS, kindFor, labelFor, type FieldKind } from "./schema";
import { getState, setDocDraft, setProjectDraft } from "./store";

/* Every piece of content as a list of places: which document or project it
   lives in, the screen that edits it, its field path and a readable trail
   ("Hero › Title"). Search, find & replace, the health check and the
   changes review all read the content through this. */

export type Path = (string | number)[];

export interface Loc {
  kind: "doc" | "project";
  /** Document key or project id. */
  ref: string;
  /** "Home", "Northbound"… */
  owner: string;
  /** "Pages", "Project"… */
  group: string;
  /** CMS screen that edits it. */
  route: string;
  /** Full field path: [docKey, …] or ["project", …]. */
  path: Path;
  /** path joined with dots: the field's anchor in the editor. */
  key: string;
  /** "Hero › Slides › #2 › Title" */
  crumb: string;
  value: unknown;
  fieldKind: FieldKind;
  /** The object the value sits in (for sibling checks like alt text). */
  parent: Record<string, unknown> | unknown[] | null;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export const crumbFor = (path: Path) => path.slice(1).map((_, i) => labelFor(path.slice(0, i + 2))).join(" › ");

/** Every leaf value (strings, numbers, toggles) in the working drafts. */
export function allLeaves(): Loc[] {
  const s = getState();
  const out: Loc[] = [];
  const walk = (v: unknown, path: Path, base: Omit<Loc, "path" | "key" | "crumb" | "value" | "fieldKind" | "parent">, parent: Loc["parent"]) => {
    const kind = kindFor(path, v);
    if (kind === "hidden") return;
    if (Array.isArray(v) && kind !== "projects" && kind !== "sections") {
      v.forEach((x, i) => walk(x, [...path, i], base, v));
      return;
    }
    if (isObj(v)) {
      for (const [k, x] of Object.entries(v)) walk(x, [...path, k], base, v);
      return;
    }
    out.push({ ...base, path, key: path.join("."), crumb: crumbFor(path), value: v, fieldKind: kind, parent });
  };
  for (const [k, d] of Object.entries(s.docs)) {
    const meta = DOCS[k as DocKey];
    if (!meta || !isObj(d.draft)) continue;
    const base = { kind: "doc" as const, ref: k, owner: meta.title, group: meta.group, route: `/doc/${k}` };
    for (const [f, x] of Object.entries(d.draft)) walk(x, [k, f], base, d.draft);
  }
  for (const p of s.projects) {
    const base = { kind: "project" as const, ref: p.id, owner: p.data.title || "Untitled project", group: "Project", route: `/projects/${p.id}` };
    for (const [f, x] of Object.entries(p.data)) {
      if (f === "slug") continue; // edited as the page address, not as text
      walk(x, ["project", f], base, p.data as unknown as Record<string, unknown>);
    }
  }
  return out;
}

const TEXT_KINDS = new Set<FieldKind>(["text", "textarea", "link", "stringList", "paragraphs"]);

/** Words people read and write: what search and find & replace look at. */
export const textLeaves = () => allLeaves().filter((l) => typeof l.value === "string" && TEXT_KINDS.has(l.fieldKind));

/** A copy of obj with the value at path replaced. */
export function setAt<T>(obj: T, path: Path, value: unknown): T {
  if (!path.length) return value as T;
  const [head, ...rest] = path;
  if (Array.isArray(obj)) {
    const next = [...obj];
    next[head as number] = setAt(next[head as number], rest, value);
    return next as T;
  }
  const o = (isObj(obj) ? obj : {}) as Record<string, unknown>;
  return { ...o, [head]: setAt(o[head as string], rest, value) } as T;
}

/** Apply many edits to drafts, one write per document or project. */
export function applyEdits(edits: { loc: Loc; value: unknown }[]) {
  const s = getState();
  const docs = new Map<string, unknown>();
  const projects = new Map<string, Project>();
  for (const { loc, value } of edits) {
    if (loc.kind === "doc") {
      const cur = docs.get(loc.ref) ?? s.docs[loc.ref]?.draft;
      docs.set(loc.ref, setAt(cur, loc.path.slice(1), value));
    } else {
      const cur = projects.get(loc.ref) ?? s.projects.find((p) => p.id === loc.ref)?.data;
      if (cur) projects.set(loc.ref, setAt(cur, loc.path.slice(1), value));
    }
  }
  docs.forEach((d, k) => setDocDraft(k, d));
  projects.forEach((d, id) => setProjectDraft(id, { data: d }));
}

export interface Change {
  path: Path;
  crumb: string;
  before: string;
  after: string;
}

const show = (v: unknown) => {
  if (v === undefined || v === null || v === "") return "(empty)";
  if (typeof v === "boolean") return v ? "On" : "Off";
  if (Array.isArray(v)) return `${v.length} item${v.length === 1 ? "" : "s"}`;
  if (isObj(v)) return "(group)";
  return String(v);
};

/** Field-by-field differences between a saved value and its draft. */
export function diff(a: unknown, b: unknown, path: Path, out: Change[] = []): Change[] {
  if (JSON.stringify(a) === JSON.stringify(b)) return out;
  if (isObj(a) && isObj(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], [...path, k], out);
    return out;
  }
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) {
    a.forEach((x, i) => diff(x, b[i], [...path, i], out));
    return out;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    out.push({ path, crumb: crumbFor(path), before: show(a), after: `${show(b)} (added, removed or reordered)` });
    return out;
  }
  out.push({ path, crumb: crumbFor(path), before: show(a), after: show(b) });
  return out;
}
