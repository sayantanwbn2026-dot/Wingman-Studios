import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Copy, Film, ImageIcon, Plus, Trash2, X } from "lucide-react";
import React, { useEffect, useId, useState } from "react";
import { smallImage } from "../../cms/images";
import { HOME_SECTIONS, blankOf, hintFor, kindFor, labelFor, type FieldKind } from "../schema";
import { pendingIndexIn, usePendingFocus } from "../focus";
import { getState, useStore } from "../store";
import { Button, FieldShell, IconButton, Modal, Select, TextArea, TextInput, Toggle, confirmDialog, cx, errorText, toast } from "../ui";
import { MediaGrid, uploadFiles } from "./MediaPicker";

/* One field, any shape. Strings, numbers and toggles render as inputs; lists
   as reorderable cards; groups as labelled blocks — recursively, so every
   value in the content can be edited without a hand-built form. */

type Path = (string | number)[];

export interface FieldProps {
  path: Path;
  value: unknown;
  /** The seed value at this path: the shape new list items copy. */
  template?: unknown;
  onChange: (v: unknown) => void;
  /** Keys of the object this field sits in (to name link labels etc.). */
  siblings?: string[];
  depth?: number;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export const Field: React.FC<FieldProps> = (props) => {
  const { path, value, template, siblings } = props;
  const kind: FieldKind = kindFor(path, value ?? template);
  const hint = hintFor(path);
  let label = labelFor(path);
  const key = String(path[path.length - 1]);
  let help = hint.help;
  if (siblings?.includes("href") && key === "label") {
    label = "Link text";
    help = undefined;
  }
  if (kind === "hidden") return null;
  const common = { ...props, label, help };
  // Every field carries its path, so search, the health check and the
  // changes review can scroll to it and flash it.
  return <div data-cms-path={path.join(".")}>{renderField(kind, common, props)}</div>;
};

function renderField(kind: FieldKind, common: FieldProps & { label: string; help?: string }, props: FieldProps): React.ReactNode {
  const { value } = props;
  const label = common.label;
  switch (kind) {
    case "toggle":
      return <Toggle checked={Boolean(value)} onChange={props.onChange} label={label} />;
    case "number":
      return <NumberField {...common} />;
    case "textarea":
      return <TextField {...common} multiline />;
    case "text":
      return <TextField {...common} />;
    case "image":
      return <MediaField {...common} accept="image" />;
    case "video":
      return <MediaField {...common} accept="video" />;
    case "media":
      return <MediaField {...common} accept="any" />;
    case "link":
      return <LinkField {...common} />;
    case "select":
      return <SelectField {...common} options={hintFor(props.path).options ?? []} />;
    case "project":
      return <ProjectField {...common} />;
    case "projects":
      return <ProjectsField {...common} />;
    case "sections":
      return <SectionsField {...common} />;
    case "stringList":
      return <StringList {...common} />;
    case "paragraphs":
      return <StringList {...common} paragraphs />;
    case "list":
      return <ObjectList {...common} />;
    case "group":
      return <Group {...common} />;
    default:
      return null;
  }
}

type Common = FieldProps & { label: string; help?: string };

const TextField: React.FC<Common & { multiline?: boolean }> = ({ label, help, value, onChange, multiline }) => {
  const id = useId();
  const v = typeof value === "string" ? value : value == null ? "" : String(value);
  return (
    <FieldShell label={label} help={help} htmlFor={id}>
      {multiline ? (
        <TextArea id={id} value={v} onChange={(e) => onChange(e.target.value)} minRows={2} />
      ) : (
        <TextInput id={id} value={v} onChange={(e) => onChange(e.target.value)} />
      )}
    </FieldShell>
  );
};

const NumberField: React.FC<Common> = ({ label, help, value, onChange }) => {
  const id = useId();
  return (
    <FieldShell label={label} help={help} htmlFor={id}>
      <TextInput
        id={id}
        type="number"
        step="any"
        value={typeof value === "number" ? value : value === "" || value == null ? "" : Number(value)}
        onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
        className="max-w-[200px] tabular-nums"
      />
    </FieldShell>
  );
};

const SelectField: React.FC<Common & { options: { value: string; label: string }[] }> = ({ label, help, value, onChange, options }) => {
  const id = useId();
  return (
    <FieldShell label={label} help={help} htmlFor={id}>
      <Select id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    </FieldShell>
  );
};

const isVideoUrl = (u: string) => /\.(mp4|webm|mov)(\?|$)/i.test(u);

/* Image / video: a preview, choose from the library, upload by dropping a
   file on it, or paste a link. */
const MediaField: React.FC<Common & { accept: "image" | "video" | "any" }> = ({ label, help, value, onChange, accept }) => {
  const [open, setOpen] = useState(false);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const url = typeof value === "string" ? value : "";
  const video = url ? isVideoUrl(url) : accept === "video";
  const drop = async (files: FileList) => {
    setBusy(true);
    try {
      const [f] = await uploadFiles([files[0]]);
      onChange(f.url);
      toast("Uploaded and placed");
    } catch (e) {
      toast(errorText(e), "error");
    } finally {
      setBusy(false);
    }
  };
  return (
    <FieldShell label={label} help={help}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (e.dataTransfer.files.length) drop(e.dataTransfer.files);
        }}
        className={cx("flex items-stretch gap-3 border p-2", drag ? "border-[#2A2926] bg-[#ECE9E3]" : "border-[#DEDAD3] bg-[#FBFAF7]")}
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="relative flex h-[84px] w-[112px] shrink-0 cursor-pointer items-center justify-center overflow-hidden bg-[#ECE9E3]"
          aria-label={`Choose ${label.toLowerCase()}`}
        >
          {url ? (
            video ? (
              <video src={url} muted preload="metadata" className="h-full w-full object-cover" />
            ) : (
              <img src={smallImage(url)} alt="" className="h-full w-full object-cover" />
            )
          ) : video ? (
            <Film className="h-5 w-5 text-[#A9A59D]" strokeWidth={1.5} />
          ) : (
            <ImageIcon className="h-5 w-5 text-[#A9A59D]" strokeWidth={1.5} />
          )}
        </button>
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
          <p className="type-small truncate text-[#6E6B64]" title={url}>
            {busy ? "Uploading…" : url ? url.split("/").pop()?.split("?")[0] : "Nothing chosen — drop a file here"}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
              {url ? "Replace" : "Choose"}
            </Button>
            {url ? (
              <Button size="sm" variant="ghost" onClick={() => onChange("")}>
                Remove
              </Button>
            ) : null}
          </div>
        </div>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title={`Choose ${label.toLowerCase()}`} wide>
        <MediaGrid
          accept={accept}
          current={url}
          onPick={(u) => {
            onChange(u);
            setOpen(false);
          }}
        />
      </Modal>
    </FieldShell>
  );
};

/* Links: a page on the site, a section, a project — or any web or email
   address. */
const LinkField: React.FC<Common> = ({ label, help, value, onChange }) => {
  const id = useId();
  const projects = useStore((s) => s.projects);
  const v = typeof value === "string" ? value : "";
  const pages: [string, string][] = [
    ["/", "Home"],
    ["/work", "Work"],
    ["/services", "Services"],
    ["/about", "About"],
    ["/contact", "Contact"],
    ["/privacy-policy", "Privacy"],
    ["/terms", "Terms"],
    ["/#faq", "Home → Questions"],
    ["/#services", "Home → Services"],
    ["/work#archive", "Work → Archive"],
    ...projects.map((p) => [`/work/${p.slug}`, `Project → ${p.data.title}`] as [string, string]),
  ];
  const known = pages.some(([h]) => h === v);
  return (
    <FieldShell label={label} help={help ?? "A page on the site, or any web address (https://…) or email (mailto:…)."} htmlFor={id}>
      <div className="flex flex-col gap-2 min-[640px]:flex-row">
        <Select value={known ? v : "__custom"} onChange={(e) => e.target.value !== "__custom" && onChange(e.target.value)} className="min-[640px]:max-w-[260px]">
          {pages.map(([h, l]) => (
            <option key={h} value={h}>
              {l}
            </option>
          ))}
          <option value="__custom">Other address…</option>
        </Select>
        <TextInput id={id} value={v} onChange={(e) => onChange(e.target.value)} placeholder="https://…" />
      </div>
    </FieldShell>
  );
};

const ProjectField: React.FC<Common> = ({ label, help, value, onChange }) => {
  const id = useId();
  const projects = useStore((s) => s.projects);
  return (
    <FieldShell label={label} help={help} htmlFor={id}>
      <Select id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
        <option value="">— None —</option>
        {projects.map((p) => (
          <option key={p.id} value={p.slug}>
            {p.data.title}
            {p.published ? "" : " (draft)"}
          </option>
        ))}
      </Select>
    </FieldShell>
  );
};

/* An ordered pick of projects (home page's selected works). */
const ProjectsField: React.FC<Common> = ({ label, help, value, onChange }) => {
  const projects = useStore((s) => s.projects);
  const list = Array.isArray(value) ? (value as string[]) : [];
  const title = (slug: string) => projects.find((p) => p.slug === slug)?.data.title ?? `${slug} (missing)`;
  const left = projects.filter((p) => !list.includes(p.slug));
  const move = (i: number, d: number) => {
    const next = [...list];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    onChange(next);
  };
  return (
    <FieldShell label={label} help={help}>
      <ol className="flex flex-col border border-[#DEDAD3]">
        {list.map((slug, i) => (
          <li key={slug} className="flex items-center gap-2 border-b border-[#DEDAD3] bg-[#FBFAF7] px-3 py-1.5 last:border-b-0">
            <span className="type-micro w-6 tabular-nums text-[#A9A59D]">{String(i + 1).padStart(2, "0")}</span>
            <span className="type-small flex-1 text-[#2A2926]">{title(slug)}</span>
            <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
              <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} />
            </IconButton>
            <IconButton label="Move down" disabled={i === list.length - 1} onClick={() => move(i, 1)}>
              <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
            </IconButton>
            <IconButton label="Remove" onClick={() => onChange(list.filter((s) => s !== slug))}>
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </IconButton>
          </li>
        ))}
        {!list.length ? <li className="type-small px-3 py-3 text-[#6E6B64]">No projects chosen.</li> : null}
      </ol>
      {left.length ? (
        <Select value="" onChange={(e) => e.target.value && onChange([...list, e.target.value])} className="mt-2">
          <option value="">+ Add a project…</option>
          {left.map((p) => (
            <option key={p.id} value={p.slug}>
              {p.data.title}
            </option>
          ))}
        </Select>
      ) : null}
    </FieldShell>
  );
};

/* The home page's sections: order and visibility. */
const SectionsField: React.FC<Common> = ({ label, help, value, onChange }) => {
  const list = (Array.isArray(value) ? value : []) as { id: string; visible: boolean }[];
  const move = (i: number, d: number) => {
    const next = [...list];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    onChange(next);
  };
  return (
    <FieldShell label={label} help={help}>
      <ol className="flex flex-col border border-[#DEDAD3]">
        {list.map((s, i) => (
          <li key={s.id} className={cx("flex items-center gap-3 border-b border-[#DEDAD3] px-3 py-1.5 last:border-b-0", s.visible ? "bg-[#FBFAF7]" : "bg-[#ECE9E3]")}>
            <span className="type-micro w-6 tabular-nums text-[#A9A59D]">{String(i + 1).padStart(2, "0")}</span>
            <span className={cx("type-small flex-1", s.visible ? "text-[#2A2926]" : "text-[#6E6B64] line-through")}>{HOME_SECTIONS[s.id] ?? s.id}</span>
            <Toggle checked={s.visible} onChange={(v) => onChange(list.map((x, j) => (j === i ? { ...x, visible: v } : x)))} label={s.visible ? "Shown" : "Hidden"} />
            <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
              <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} />
            </IconButton>
            <IconButton label="Move down" disabled={i === list.length - 1} onClick={() => move(i, 1)}>
              <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
            </IconButton>
          </li>
        ))}
      </ol>
    </FieldShell>
  );
};

/* A list of plain strings (tags, options, paragraphs). */
const StringList: React.FC<Common & { paragraphs?: boolean }> = ({ label, help, value, onChange, paragraphs, path }) => {
  const list = (Array.isArray(value) ? value : []) as string[];
  const set = (i: number, v: string) => onChange(list.map((x, j) => (j === i ? v : x)));
  const move = (i: number, d: number) => {
    const next = [...list];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    onChange(next);
  };
  const long = paragraphs || list.some((x) => x.length > 60);
  return (
    <FieldShell label={label} help={help}>
      <div className="flex flex-col gap-2">
        {list.map((s, i) => (
          <div key={`${path.join(".")}-${i}`} className="flex items-start gap-1">
            {long ? (
              <TextArea value={s} onChange={(e) => set(i, e.target.value)} minRows={2} />
            ) : (
              <TextInput value={s} onChange={(e) => set(i, e.target.value)} />
            )}
            <div className="flex shrink-0 flex-col min-[640px]:flex-row">
              <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} />
              </IconButton>
              <IconButton label="Move down" disabled={i === list.length - 1} onClick={() => move(i, 1)}>
                <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
              </IconButton>
              <IconButton label="Remove" onClick={() => onChange(list.filter((_, j) => j !== i))}>
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </IconButton>
            </div>
          </div>
        ))}
        <Button size="sm" variant="ghost" className="w-fit" onClick={() => onChange([...list, ""])}>
          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
          {paragraphs ? "Add paragraph" : "Add"}
        </Button>
      </div>
    </FieldShell>
  );
};

/* A group of fields (an object). Top-level groups get a heading; nested
   ones are framed. */
const Group: React.FC<Common> = ({ label, help, value, onChange, template, path, depth = 0 }) => {
  const obj = isObj(value) ? value : {};
  const tpl = isObj(template) ? template : {};
  const keys = Array.from(new Set([...Object.keys(tpl), ...Object.keys(obj)]));
  return (
    <fieldset className={cx("flex min-w-0 flex-col gap-5", depth > 0 && "border border-[#DEDAD3] bg-[#F8F6F2] p-4")}>
      {depth > 0 ? (
        <legend className="type-micro -ml-1 px-1 text-[#2A2926]">
          {label}
          {help ? <span className="type-small ml-2 normal-case tracking-normal text-[#6E6B64]">{help}</span> : null}
        </legend>
      ) : null}
      {keys.map((k) => (
        <Field
          key={k}
          path={[...path, k]}
          value={obj[k] ?? (tpl[k] !== undefined ? blankOf(tpl[k]) : undefined)}
          template={tpl[k]}
          siblings={keys}
          depth={depth + 1}
          onChange={(v) => onChange({ ...obj, [k]: v })}
        />
      ))}
    </fieldset>
  );
};

/* A list of objects: collapsible cards with move, duplicate and delete. */
const ObjectList: React.FC<Common> = ({ label, help, value, onChange, template, path, depth = 0 }) => {
  const list = (Array.isArray(value) ? value : []) as unknown[];
  const tplItem = Array.isArray(template) && template.length ? template[0] : list[0];
  const hint = hintFor(path);
  const [open, setOpen] = useState<number | null>(list.length === 1 ? 0 : null);
  // A jump to a field inside one of these items opens that item.
  const target = usePendingFocus();
  const want = pendingIndexIn(target, path.join("."));
  useEffect(() => {
    if (want !== null && want < list.length) setOpen(want);
  }, [want, list.length]);
  const noun = hint.itemNoun ?? "item";
  const titleOf = (it: unknown, i: number) => {
    if (isObj(it)) {
      const k = hint.itemTitle ?? ["title", "label", "name", "question", "heading", "alt", "period"].find((x) => typeof it[x] === "string" && it[x]);
      const t = k ? String(it[k] ?? "") : "";
      if (t) return t;
    }
    return `${noun.charAt(0).toUpperCase() + noun.slice(1)} ${i + 1}`;
  };
  const thumbOf = (it: unknown) => {
    if (!isObj(it)) return "";
    const u = ["image", "src", "cover", "photo", "previewImage"].map((k) => it[k]).find((x) => typeof x === "string" && x && !isVideoUrl(x as string));
    return (u as string) || "";
  };
  const move = (i: number, d: number) => {
    const next = [...list];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    onChange(next);
    setOpen(open === i ? i + d : open);
  };
  const remove = async (i: number) => {
    const ok = await confirmDialog({ title: `Remove this ${noun}?`, body: `“${titleOf(list[i], i)}” will be removed when you save.`, confirm: "Remove", danger: true });
    if (ok) {
      onChange(list.filter((_, j) => j !== i));
      setOpen(null);
    }
  };
  return (
    <FieldShell label={label} help={help} aside={<span className="type-micro text-[#6E6B64]">{list.length}</span>}>
      <div className="flex flex-col border border-[#DEDAD3]">
        {list.map((it, i) => {
          const isOpen = open === i;
          const thumb = thumbOf(it);
          return (
            <div key={i} className="border-b border-[#DEDAD3] last:border-b-0">
              <div className={cx("flex items-center gap-2 px-2 py-1.5", isOpen ? "bg-[#ECE9E3]" : "bg-[#FBFAF7] hover:bg-[#F3F1EC]")}>
                <button type="button" onClick={() => setOpen(isOpen ? null : i)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1 text-left">
                  {isOpen ? <ChevronDown className="h-4 w-4 shrink-0 text-[#6E6B64]" strokeWidth={1.5} /> : <ChevronRight className="h-4 w-4 shrink-0 text-[#6E6B64]" strokeWidth={1.5} />}
                  {thumb ? <img src={smallImage(thumb)} alt="" className="h-8 w-10 shrink-0 object-cover" /> : null}
                  <span className="type-micro w-6 shrink-0 tabular-nums text-[#A9A59D]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="type-small min-w-0 truncate text-[#2A2926]">{titleOf(it, i)}</span>
                </button>
                <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} />
                </IconButton>
                <IconButton label="Move down" disabled={i === list.length - 1} onClick={() => move(i, 1)}>
                  <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                </IconButton>
                <IconButton
                  label="Duplicate"
                  onClick={() => {
                    const next = [...list];
                    next.splice(i + 1, 0, JSON.parse(JSON.stringify(it)));
                    onChange(next);
                    setOpen(i + 1);
                  }}
                >
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                </IconButton>
                <IconButton label="Remove" onClick={() => remove(i)}>
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                </IconButton>
              </div>
              {isOpen ? (
                <div className="border-t border-[#DEDAD3] bg-[#F5F3EF] px-4 py-4">
                  {isObj(it) ? (
                    <Group
                      path={[...path, i]}
                      label=""
                      value={it}
                      template={tplItem}
                      depth={0}
                      onChange={(v) => onChange(list.map((x, j) => (j === i ? v : x)))}
                    />
                  ) : (
                    <Field path={[...path, i]} value={it} template={tplItem} onChange={(v) => onChange(list.map((x, j) => (j === i ? v : x)))} depth={depth + 1} />
                  )}
                </div>
              ) : null}
            </div>
          );
        })}
        {!list.length ? <p className="type-small bg-[#FBFAF7] px-3 py-3 text-[#6E6B64]">Empty.</p> : null}
      </div>
      <Button
        size="sm"
        variant="ghost"
        className="w-fit"
        onClick={() => {
          onChange([...list, tplItem !== undefined ? blankOf(tplItem) : ""]);
          setOpen(list.length);
        }}
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
        Add {noun}
      </Button>
    </FieldShell>
  );
};

/** Keep TS happy where the store is read outside React. */
export const _store = getState;
