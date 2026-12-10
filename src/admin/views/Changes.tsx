import { ArrowUpRight, Check, Undo2 } from "lucide-react";
import React, { useState } from "react";
import type { DocKey } from "../../cms/seed";
import { jumpTo } from "../focus";
import { diff, type Change } from "../locate";
import { DOCS } from "../schema";
import { ConflictError, discardDoc, discardProject, getState, isDocDirty, isProjectDirty, saveDoc, saveProject, useStore } from "../store";
import { Button, confirmDialog, errorText, toast } from "../ui";

/* Every unsaved change on the site in one list, field by field: what it was,
   what it will be. Publish them one at a time or all together, or throw any
   of them away. */

interface Pending {
  kind: "doc" | "project";
  ref: string;
  title: string;
  group: string;
  route: string;
  changes: Change[];
  note?: string;
}

function pendingChanges(): Pending[] {
  const s = getState();
  const out: Pending[] = [];
  for (const k of Object.keys(s.docs)) {
    if (!isDocDirty(k)) continue;
    const d = s.docs[k];
    out.push({ kind: "doc", ref: k, title: DOCS[k as DocKey]?.title ?? k, group: DOCS[k as DocKey]?.group ?? "", route: `/doc/${k}`, changes: diff(d.saved, d.draft, [k]) });
  }
  for (const p of s.projects) {
    if (!isProjectDirty(p.id)) continue;
    const saved = JSON.parse(s.savedProjects[p.id] ?? "{}") as { slug?: string; data?: unknown };
    const changes = diff(saved.data, p.data, ["project"]).filter((c) => c.path[1] !== "slug");
    if (saved.slug !== p.slug) changes.unshift({ path: ["project", "slug"], crumb: "Address", before: `/work/${saved.slug}`, after: `/work/${p.slug}` });
    out.push({
      kind: "project",
      ref: p.id,
      title: p.data.title || "Untitled project",
      group: p.published ? "Project" : "Project · draft",
      route: `/projects/${p.id}`,
      changes,
      note: p.published ? undefined : "Draft project: saving doesn't put it on the site.",
    });
  }
  return out;
}

const clip = (t: string) => (t.length > 220 ? `${t.slice(0, 220)}…` : t);

export const Changes: React.FC = () => {
  useStore((s) => s.docs);
  useStore((s) => s.projects);
  useStore((s) => s.savedProjects);
  const [busy, setBusy] = useState<string | null>(null);
  const items = pendingChanges();

  const publish = async (it: Pending, force = false): Promise<boolean> => {
    try {
      if (it.kind === "doc") await saveDoc(it.ref, { force });
      else await saveProject(it.ref);
      return true;
    } catch (e) {
      if (e instanceof ConflictError) {
        const ok = await confirmDialog({
          title: `Someone else saved ${it.title}`,
          body: "Another editor saved it after you started. Publish yours and replace theirs? (Theirs stays in History.)",
          confirm: "Publish mine",
        });
        return ok ? publish(it, true) : false;
      }
      toast(`${it.title}: ${errorText(e)}`, "error");
      return false;
    }
  };

  const publishOne = async (it: Pending) => {
    setBusy(it.ref);
    if (await publish(it)) toast(`${it.title} published`);
    setBusy(null);
  };

  const publishAll = async () => {
    setBusy("*");
    let ok = 0;
    for (const it of items) if (await publish(it)) ok++;
    setBusy(null);
    const all = ok === items.length;
    toast(all ? (ok === 1 ? "Published — live on the site" : `All ${ok} published — live on the site`) : `${ok} of ${items.length} published; the rest still need a look`, all ? "ok" : "error");
  };

  const discard = async (it: Pending) => {
    const yes = await confirmDialog({ title: `Throw away the changes to ${it.title}?`, body: `${it.changes.length} unsaved change${it.changes.length === 1 ? "" : "s"} will be lost.`, confirm: "Throw away", danger: true });
    if (!yes) return;
    if (it.kind === "doc") discardDoc(it.ref);
    else discardProject(it.ref);
  };

  const discardAll = async () => {
    const yes = await confirmDialog({ title: "Throw away every unsaved change?", body: `Unsaved changes in ${items.length} place${items.length === 1 ? "" : "s"} will be lost.`, confirm: "Throw away all", danger: true });
    if (!yes) return;
    for (const it of items) (it.kind === "doc" ? discardDoc : discardProject)(it.ref);
    toast("All unsaved changes thrown away");
  };

  const count = items.reduce((n, it) => n + it.changes.length, 0);

  return (
    <div className="mx-auto w-full max-w-[1000px] px-5 pb-24 pt-8 min-[1024px]:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DEDAD3] pb-6">
        <div className="flex flex-col gap-1">
          <span className="type-micro text-[#6E6B64]">Publishing</span>
          <h1 className="text-[28px] leading-tight tracking-[-0.02em] text-[#2A2926]">Review changes</h1>
          <p className="type-body max-w-[62ch] text-[#6E6B64]">
            {items.length
              ? `${count} unsaved change${count === 1 ? "" : "s"} in ${items.length} place${items.length === 1 ? "" : "s"}. Check them, then publish.`
              : "Everything is saved. Edits you make anywhere in the CMS collect here until you publish them."}
          </p>
        </div>
        {items.length ? (
          <div className="flex gap-2">
            <Button variant="ghost" onClick={discardAll} disabled={!!busy}>
              Throw away all
            </Button>
            <Button variant="primary" onClick={publishAll} disabled={!!busy}>
              <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
              {busy === "*" ? "Publishing…" : `Publish all (${items.length})`}
            </Button>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-6 pt-6">
        {items.map((it) => (
          <section key={it.kind + it.ref} className="border border-[#DEDAD3] bg-[#FBFAF7]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEDAD3] px-4 py-3">
              <div className="flex min-w-0 flex-col">
                <span className="type-micro text-[#6E6B64]">{it.group}</span>
                <span className="text-[18px] tracking-[-0.01em] text-[#2A2926]">{it.title}</span>
                {it.note ? <span className="type-small text-[#6E6B64]">{it.note}</span> : null}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="ghost" onClick={() => jumpTo(it.route, it.changes[0]?.path.join(".") ?? "")}>
                  Open
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => discard(it)} disabled={!!busy}>
                  <Undo2 className="h-3 w-3" strokeWidth={1.5} />
                  Throw away
                </Button>
                <Button size="sm" variant="primary" onClick={() => publishOne(it)} disabled={!!busy}>
                  {busy === it.ref ? "Publishing…" : "Publish"}
                </Button>
              </div>
            </div>
            <ul className="flex flex-col">
              {it.changes.slice(0, 40).map((c) => (
                <li key={c.path.join(".")} className="grid grid-cols-1 gap-1 border-b border-[#DEDAD3] px-4 py-3 last:border-b-0 min-[760px]:grid-cols-[220px_1fr] min-[760px]:gap-4">
                  <button type="button" onClick={() => jumpTo(it.route, c.path.join("."))} className="type-micro w-fit cursor-pointer text-left text-[#6E6B64] underline-offset-4 hover:text-[#2A2926] hover:underline">
                    {c.crumb || "Whole section"}
                  </button>
                  <div className="flex min-w-0 flex-col gap-1">
                    <p className="type-small break-words text-[#8A867E] line-through decoration-[#A9A59D]">{clip(c.before)}</p>
                    <p className="type-small break-words text-[#2A2926]">{clip(c.after)}</p>
                  </div>
                </li>
              ))}
              {it.changes.length > 40 ? <li className="type-small px-4 py-3 text-[#6E6B64]">…and {it.changes.length - 40} more.</li> : null}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};
