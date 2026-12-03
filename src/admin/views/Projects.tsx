import { ArrowDown, ArrowUp, Copy, ExternalLink, Plus, Trash2 } from "lucide-react";
import React, { useState } from "react";
import { smallImage } from "../../cms/images";
import type { Project } from "../../cms/types";
import { blankProject } from "../schema";
import { createProject, deleteProject, isProjectDirty, reorderProjects, setPublished, useStore } from "../store";
import { Button, IconButton, Toggle, confirmDialog, cx, errorText, toast } from "../ui";
import { go } from "./router";

/* All projects, in the order the site shows them. Publishing and ordering
   take effect straight away; open a project to edit its page. */
export const Projects: React.FC = () => {
  const projects = useStore((s) => s.projects);
  const [busy, setBusy] = useState(false);
  const sorted = [...projects].sort((a, b) => a.sort - b.sort);

  const add = async (base?: Project) => {
    setBusy(true);
    try {
      const fresh = base ? { ...JSON.parse(JSON.stringify(base)), slug: `${base.slug}-copy`, title: `${base.title} (copy)` } : blankProject();
      const id = await createProject(fresh);
      toast(base ? "Copy created as a draft" : "New project created as a draft");
      go(`/projects/${id}`);
    } catch (e) {
      toast(errorText(e), "error");
    } finally {
      setBusy(false);
    }
  };

  const move = async (i: number, d: number) => {
    const ids = sorted.map((p) => p.id);
    const [x] = ids.splice(i, 1);
    ids.splice(i + d, 0, x);
    try {
      await reorderProjects(ids);
      toast("Order saved");
    } catch (e) {
      toast(errorText(e), "error");
    }
  };

  const togglePublish = async (id: string, published: boolean) => {
    try {
      await setPublished(id, published);
      toast(published ? "Published — live on the site" : "Unpublished — hidden from the site");
    } catch (e) {
      toast(errorText(e), "error");
    }
  };

  const remove = async (id: string, title: string) => {
    const ok = await confirmDialog({
      title: "Delete this project?",
      body: `“${title}” and its page will be removed from the site. A copy stays in the history on the database, but it won't be listed here.`,
      confirm: "Delete project",
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteProject(id);
      toast("Project deleted");
    } catch (e) {
      toast(errorText(e), "error");
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 pb-24 pt-8 min-[1024px]:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DEDAD3] pb-6">
        <div className="flex flex-col gap-1">
          <span className="type-micro text-[#6E6B64]">Content</span>
          <h1 className="text-[28px] leading-tight tracking-[-0.02em] text-[#2A2926]">Projects</h1>
          <p className="type-body max-w-[60ch] text-[#6E6B64]">
            Each project has its own page at /work/…, built from sections you arrange. The order here is the order on the work page.
          </p>
        </div>
        <Button variant="primary" onClick={() => add()} disabled={busy}>
          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
          New project
        </Button>
      </div>

      <ol className="flex flex-col">
        {sorted.map((p, i) => (
          <li key={p.id} className="flex flex-wrap items-center gap-4 border-b border-[#DEDAD3] py-3 min-[760px]:flex-nowrap">
            <span className="type-micro w-6 tabular-nums text-[#A9A59D]">{String(i + 1).padStart(2, "0")}</span>
            <button type="button" onClick={() => go(`/projects/${p.id}`)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 text-left">
              <span className="h-14 w-20 shrink-0 overflow-hidden bg-[#ECE9E3]">
                {p.data.cover ? <img src={smallImage(p.data.cover)} alt="" className="h-full w-full object-cover" /> : null}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-[18px] tracking-[-0.01em] text-[#2A2926]">
                  {p.data.title || "Untitled"}
                  {isProjectDirty(p.id) ? <span className="type-micro ml-2 text-[#6E6B64]">· unsaved changes</span> : null}
                </span>
                <span className="type-small truncate text-[#6E6B64]">
                  {[p.data.discipline, p.data.year, `/work/${p.slug}`].filter(Boolean).join(" · ")}
                </span>
              </span>
            </button>
            <span className="flex items-center gap-3">
              <span className={cx("type-micro w-[76px]", p.published ? "text-[#2A2926]" : "text-[#6E6B64]")}>{p.published ? "Published" : "Draft"}</span>
              <Toggle checked={p.published} onChange={(v) => togglePublish(p.id, v)} label={p.published ? `Unpublish ${p.data.title}` : `Publish ${p.data.title}`} srOnly />
            </span>
            <span className="flex items-center">
              <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} />
              </IconButton>
              <IconButton label="Move down" disabled={i === sorted.length - 1} onClick={() => move(i, 1)}>
                <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
              </IconButton>
              <a
                href={`/work/${p.slug}`}
                target="_blank"
                rel="noreferrer"
                title="Open the page"
                className="flex h-8 w-8 items-center justify-center text-[#6E6B64] hover:bg-[#DEDAD3] hover:text-[#2A2926]"
              >
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
              <IconButton label="Duplicate" onClick={() => add(p.data)}>
                <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
              </IconButton>
              <IconButton label="Delete" onClick={() => remove(p.id, p.data.title)}>
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              </IconButton>
              <Button size="sm" className="ml-2" onClick={() => go(`/projects/${p.id}`)}>
                Edit
              </Button>
            </span>
          </li>
        ))}
        {!sorted.length ? <li className="type-body py-10 text-[#6E6B64]">No projects yet. Create the first one.</li> : null}
      </ol>
    </div>
  );
};
