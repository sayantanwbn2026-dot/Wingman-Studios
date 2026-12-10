import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Copy, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import type { Block, BlockType, Project } from "../../cms/types";
import { Field } from "../fields/Field";
import { pendingIndexIn, usePendingFocus } from "../focus";
import { BLOCKS, blankProject, newBlock } from "../schema";
import { deleteProject, discardProject, isProjectDirty, saveProject, setProjectDraft, setPublished, useStore } from "../store";
import { Button, FieldShell, IconButton, Modal, TextInput, Toggle, confirmDialog, cx, errorText, timeAgo, toast } from "../ui";
import { EditorLayout } from "./EditorLayout";
import { HistoryButton } from "./History";
import { go } from "./router";

const slugify = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

/* A project and its page. Three tabs: the basics (name, address, cover,
   facts), the page itself (sections you add, arrange, hide and edit), and
   how it appears in search. */
export const ProjectEditor: React.FC<{ id: string }> = ({ id }) => {
  const row = useStore((s) => s.projects.find((p) => p.id === id));
  const projects = useStore((s) => s.projects);
  const [tab, setTab] = useState<"basics" | "page" | "seo">("page");
  const [saving, setSaving] = useState(false);
  const [focus, setFocus] = useState<string | undefined>(undefined);
  const template = useMemo(() => blankProject() as unknown as Project, []);
  // A jump into this project opens the tab that holds the field.
  const target = usePendingFocus();
  useEffect(() => {
    if (!target?.startsWith("project.")) return;
    setTab(target.startsWith("project.blocks") ? "page" : target.startsWith("project.seo") ? "seo" : "basics");
  }, [target]);
  if (!row) {
    return (
      <div className="px-8 py-10">
        <p className="type-body text-[#6E6B64]">This project doesn't exist any more.</p>
        <Button className="mt-4" onClick={() => go("/projects")}>
          All projects
        </Button>
      </div>
    );
  }
  const p = row.data;
  const dirty = isProjectDirty(id);
  const setData = (patch: Partial<Project>) => setProjectDraft(id, { data: { ...p, ...patch } });
  const disciplines = Array.from(new Set(projects.map((x) => x.data.discipline).filter(Boolean)));
  const slugClash = projects.some((x) => x.id !== id && x.slug === row.slug);
  const slugBad = !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.slug);

  const save = async () => {
    if (slugBad || slugClash) {
      setTab("basics");
      toast(slugClash ? "Another project already uses that address." : "The address can only use lower-case letters, numbers and dashes.", "error");
      return;
    }
    setSaving(true);
    try {
      await saveProject(id);
      toast(row.published ? `${p.title} saved — live on the site` : `${p.title} saved (draft, not on the site)`);
    } catch (e) {
      toast(errorText(e), "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    const ok = await confirmDialog({
      title: "Delete this project?",
      body: `“${p.title}” and its page will be removed from the site.`,
      confirm: "Delete project",
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteProject(id);
      toast("Project deleted");
      go("/projects");
    } catch (e) {
      toast(errorText(e), "error");
    }
  };

  const f = (key: keyof Project, extra?: Partial<React.ComponentProps<typeof Field>>) => (
    <Field
      key={key}
      path={["project", key]}
      value={p[key]}
      template={(template as unknown as Record<string, unknown>)[key]}
      onChange={(v) => setData({ [key]: v } as Partial<Project>)}
      {...extra}
    />
  );

  return (
    <EditorLayout
      eyebrow={`Project · ${row.published ? "Published" : "Draft — not on the site"}`}
      title={p.title || "Untitled"}
      dirty={dirty}
      saving={saving}
      status={row.updated_at ? `Saved ${timeAgo(row.updated_at)}` : undefined}
      onSave={save}
      onDiscard={() => discardProject(id)}
      previewPath={row.published ? `/work/${row.slug}` : undefined}
      previewFocus={focus}
      actions={
        <>
          <span className="mr-1 flex items-center gap-2">
            <Toggle
              checked={row.published}
              onChange={async (v) => {
                try {
                  await setPublished(id, v);
                  toast(v ? "Published — live on the site" : "Unpublished — hidden from the site");
                } catch (e) {
                  toast(errorText(e), "error");
                }
              }}
              label={row.published ? "Published" : "Draft"}
            />
          </span>
          <HistoryButton
            kind="project"
            refId={id}
            onRestore={(v) => {
              setProjectDraft(id, { data: { ...(v.data as Project) }, slug: v.slug ?? row.slug });
              toast("Earlier version loaded — save to publish it");
            }}
          />
        </>
      }
    >
      {!row.published ? (
        <p className="type-small mb-6 border border-[#DEDAD3] bg-[#ECE9E3] px-4 py-3 text-[#2A2926]">
          This project is a draft: it isn't on the site and the live preview is off. Switch it to Published (top right) when it's ready.
        </p>
      ) : null}

      <div role="tablist" aria-label="Project" className="mb-8 flex gap-1 border-b border-[#DEDAD3]">
        {(
          [
            ["page", "Page sections"],
            ["basics", "Basics & cover"],
            ["seo", "Search & sharing"],
          ] as const
        ).map(([k, l]) => (
          <button
            key={k}
            role="tab"
            type="button"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={cx("type-micro -mb-px cursor-pointer border-b-2 px-3 pb-3 pt-1", tab === k ? "border-[#2A2926] text-[#2A2926]" : "border-transparent text-[#6E6B64] hover:text-[#2A2926]")}
          >
            {l}
          </button>
        ))}
      </div>

      {tab === "basics" ? (
        <div className="flex flex-col gap-5">
          {f("title")}
          <div data-cms-path="project.slug">
          <FieldShell
            label="Address"
            help={slugClash ? "Another project already uses this address." : slugBad ? "Use lower-case letters, numbers and single dashes." : "The page lives at this address. Changing it breaks links people already have."}
          >
            <div className="flex items-stretch">
              <span className="type-small flex items-center border border-r-0 border-[#DEDAD3] bg-[#ECE9E3] px-3 text-[#6E6B64]">/work/</span>
              <TextInput value={row.slug} onChange={(e) => setProjectDraft(id, { slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })} className={cx((slugBad || slugClash) && "border-[#9A4B3C]")} />
              <Button className="ml-2" variant="ghost" onClick={() => setProjectDraft(id, { slug: slugify(p.title) || row.slug })} title="Make the address from the title">
                From title
              </Button>
            </div>
          </FieldShell>
          </div>
          <div className="grid grid-cols-1 gap-5 min-[700px]:grid-cols-2">
            {f("client")}
            {f("year")}
          </div>
          <div data-cms-path="project.discipline">
          <FieldShell label="Discipline" help="Used on cards, the work page filters and the cover.">
            <TextInput list={`disc-${id}`} value={p.discipline} onChange={(e) => setData({ discipline: e.target.value })} />
            <datalist id={`disc-${id}`}>
              {disciplines.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </FieldShell>
          </div>
          {f("headline", { value: p.headline })}
          {f("summary")}
          {f("outcome")}
          <div className="border-t border-[#DEDAD3] pt-6" />
          {f("cover")}
          {f("coverAlt")}
          {f("coverCorner")}
          <div className="border-t border-[#DEDAD3] pt-6" />
          {f("facts")}
          <div className="border-t border-[#DEDAD3] pt-6">
            <Button variant="danger" onClick={remove}>
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              Delete this project
            </Button>
          </div>
        </div>
      ) : tab === "seo" ? (
        <div className="flex flex-col gap-5">
          <Field path={["project", "seo"]} value={p.seo} template={template.seo} depth={0} onChange={(v) => setData({ seo: v as Project["seo"] })} />
          <div className="border border-[#DEDAD3] bg-[#FBFAF7] p-4">
            <p className="type-micro pb-2 text-[#6E6B64]">How it may look on Google</p>
            <p className="truncate text-[18px] text-[#2A2926]">{p.seo.title || `${p.title} — Wingman Studio`}</p>
            <p className="type-small text-[#6E6B64]">yoursite.com/work/{row.slug}</p>
            <p className="type-small line-clamp-2 text-[#2A2926]">{p.seo.description || p.headline}</p>
          </div>
          <p className="type-small text-[#6E6B64]">Leave these empty to use the title and the headline.</p>
        </div>
      ) : (
        <Blocks blocks={p.blocks} onChange={(blocks) => setData({ blocks })} onFocus={setFocus} />
      )}
    </EditorLayout>
  );
};

/* The page builder: sections in order, each one collapsible, hideable,
   movable, duplicable; add new ones anywhere. */
const Blocks: React.FC<{ blocks: Block[]; onChange: (b: Block[]) => void; onFocus: (id: string | undefined) => void }> = ({ blocks, onChange, onFocus }) => {
  const [open, setOpenRaw] = useState<string | null>(null);
  const setOpen = (id: string | null) => {
    setOpenRaw(id);
    if (id) onFocus(id === "motion" ? "motion" : id);
  };
  const [adding, setAdding] = useState<number | null>(null);
  const target = usePendingFocus();
  const want = pendingIndexIn(target, "project.blocks");
  useEffect(() => {
    if (want !== null && blocks[want]) setOpenRaw(blocks[want].id);
  }, [want, blocks]);

  const update = (i: number, b: Block) => onChange(blocks.map((x, j) => (j === i ? b : x)));
  const move = (i: number, d: number) => {
    const next = [...blocks];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    onChange(next);
  };
  const insert = (at: number, type: BlockType) => {
    const b = newBlock(type);
    const next = [...blocks];
    next.splice(at, 0, b);
    onChange(next);
    setOpen(b.id);
    setAdding(null);
  };
  const summary = (b: Block) => {
    const t = ("title" in b && b.title) || ("label" in b && b.label) || ("caption" in b && b.caption) || ("quote" in b && b.quote) || "";
    return String(t).slice(0, 80);
  };

  return (
    <div className="flex flex-col">
      <p className="type-small pb-4 text-[#6E6B64]">
        The cover (title, headline, facts and cover image) is always first — edit it under “Basics & cover”. Below it, the page is made of these sections, top to bottom.
      </p>
      <AddBar onClick={() => setAdding(0)} />
      {blocks.map((b, i) => {
        const isOpen = open === b.id;
        const meta = BLOCKS[b.type];
        return (
          <React.Fragment key={b.id}>
            <div className={cx("border border-[#DEDAD3]", b.hidden ? "bg-[#ECE9E3]" : "bg-[#FBFAF7]")}>
              <div className="flex items-center gap-2 px-2 py-2">
                <button type="button" onClick={() => setOpen(isOpen ? null : b.id)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left">
                  {isOpen ? <ChevronDown className="h-4 w-4 shrink-0 text-[#6E6B64]" strokeWidth={1.5} /> : <ChevronRight className="h-4 w-4 shrink-0 text-[#6E6B64]" strokeWidth={1.5} />}
                  <span className="type-micro w-6 shrink-0 tabular-nums text-[#A9A59D]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="type-micro shrink-0 border border-[#DEDAD3] bg-[#F5F3EF] px-2 py-1 text-[#2A2926]">{meta?.name ?? b.type}</span>
                  <span className={cx("type-small min-w-0 truncate", b.hidden ? "text-[#6E6B64] line-through" : "text-[#2A2926]")}>{summary(b)}</span>
                </button>
                <IconButton label={b.hidden ? "Show on the page" : "Hide from the page"} onClick={() => update(i, { ...b, hidden: !b.hidden })}>
                  {b.hidden ? <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} /> : <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />}
                </IconButton>
                <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} />
                </IconButton>
                <IconButton label="Move down" disabled={i === blocks.length - 1} onClick={() => move(i, 1)}>
                  <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                </IconButton>
                <IconButton
                  label="Duplicate"
                  onClick={() => {
                    const copy = { ...JSON.parse(JSON.stringify(b)), id: Math.random().toString(36).slice(2, 9) } as Block;
                    const next = [...blocks];
                    next.splice(i + 1, 0, copy);
                    onChange(next);
                  }}
                >
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                </IconButton>
                <IconButton
                  label="Delete section"
                  onClick={async () => {
                    const ok = await confirmDialog({ title: "Delete this section?", body: `The ${meta?.name ?? b.type} section will be removed when you save.`, confirm: "Delete", danger: true });
                    if (ok) onChange(blocks.filter((_, j) => j !== i));
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                </IconButton>
              </div>
              {isOpen ? (
                <div className="border-t border-[#DEDAD3] bg-[#F5F3EF] px-4 py-5">
                  <p className="type-small pb-4 text-[#6E6B64]">{meta?.about}</p>
                  <Field path={["project", "blocks", i]} value={b} template={newBlock(b.type)} depth={0} onChange={(v) => update(i, v as Block)} />
                </div>
              ) : null}
            </div>
            <AddBar onClick={() => setAdding(i + 1)} />
          </React.Fragment>
        );
      })}

      <Modal open={adding !== null} onClose={() => setAdding(null)} title="Add a section" wide>
        <div className="grid grid-cols-1 gap-3 min-[700px]:grid-cols-2">
          {(Object.keys(BLOCKS) as BlockType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => adding !== null && insert(adding, t)}
              className="flex cursor-pointer flex-col gap-1.5 border border-[#DEDAD3] bg-[#FBFAF7] p-4 text-left transition-colors hover:border-[#2A2926] hover:bg-white"
            >
              <span className="text-[17px] tracking-[-0.01em] text-[#2A2926]">{BLOCKS[t].name}</span>
              <span className="type-small text-[#6E6B64]">{BLOCKS[t].about}</span>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
};

const AddBar: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <div className="group relative flex h-8 items-center justify-center">
    <span className="absolute inset-x-0 top-1/2 h-px bg-transparent transition-colors group-hover:bg-[#DEDAD3]" />
    <button
      type="button"
      onClick={onClick}
      className="type-micro relative z-[1] flex cursor-pointer items-center gap-1.5 bg-[#F5F3EF] px-2 py-1 text-[#6E6B64] opacity-60 transition-opacity hover:text-[#2A2926] group-hover:opacity-100"
    >
      <Plus className="h-3 w-3" strokeWidth={1.5} />
      Add section
    </button>
  </div>
);
