import { RotateCcw } from "lucide-react";
import React, { useState } from "react";
import { SEED_DOCS, type DocKey } from "../../cms/seed";
import { mergeDoc } from "../../cms/content";
import { Field } from "../fields/Field";
import { DOCS, labelFor } from "../schema";
import { ConflictError, discardDoc, resetDocToSeed, saveDoc, setDocDraft, useStore } from "../store";
import { Button, confirmDialog, errorText, timeAgo, toast } from "../ui";
import { EditorLayout } from "./EditorLayout";
import { HistoryButton } from "./History";

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/* Where each part of a page sits on the site, so the preview can follow. */
const ON_PAGE: Partial<Record<DocKey, Record<string, string>>> = {
  home: {
    hero: "top",
    statement: "statement",
    selectedWorks: "selected-works",
    showreel: "showreel",
    projectFiles: "project-files",
    strip: "moving-strip",
    services: "services",
    process: "process",
    results: "results",
    studio: "studio-about",
    voices: "voices",
    clients: "selected-clients",
    faq: "faq",
  },
  about: { story: "story", founders: "founders", frame: "top" },
  work: { ledger: "top", archive: "archive" },
  servicesPage: { models: "models", chapter: "service-01" },
  contact: { form: "brief", preview: "brief", next: "brief" },
};

/* Edits one document (a page, a collection or a site setting). Top-level
   parts become sections with their own heading so long pages stay easy to
   scan; jump links at the top move between them. */
export const DocEditor: React.FC<{ docKey: DocKey }> = ({ docKey }) => {
  const meta = DOCS[docKey];
  const doc = useStore((s) => s.docs[docKey]);
  const [saving, setSaving] = useState(false);
  const [focus, setFocus] = useState<string | undefined>(undefined);
  if (!doc) return null;
  const draft = doc.draft as Record<string, unknown>;
  const seed = SEED_DOCS[docKey] as Record<string, unknown>;
  const dirty = JSON.stringify(doc.saved) !== JSON.stringify(doc.draft);

  const save = async (force = false) => {
    setSaving(true);
    try {
      await saveDoc(docKey, { force });
      toast(`${meta.title} saved — live on the site`);
    } catch (e) {
      if (e instanceof ConflictError) {
        const ok = await confirmDialog({
          title: "Someone else saved this",
          body: "This was changed by another editor after you opened it. Save anyway and replace their version? (Their version stays in History.)",
          confirm: "Save mine",
        });
        if (ok) {
          setSaving(false);
          return save(true);
        }
      } else toast(errorText(e), "error");
    } finally {
      setSaving(false);
    }
  };

  const keys = Array.from(new Set([...Object.keys(seed), ...Object.keys(draft)]));
  // Simple values first, then the bigger parts as their own sections.
  const simple = keys.filter((k) => !isObj(seed[k] ?? draft[k]) && !(Array.isArray(seed[k] ?? draft[k]) && (seed[k] as unknown[])?.some?.((x) => isObj(x))));
  const sections = keys.filter((k) => !simple.includes(k));
  const set = (k: string, v: unknown) => setDocDraft(docKey, { ...draft, [k]: v });

  return (
    <EditorLayout
      eyebrow={meta.group}
      title={meta.title}
      description={meta.description}
      dirty={dirty}
      saving={saving}
      status={doc.updatedAt ? `Saved ${timeAgo(doc.updatedAt)}` : undefined}
      onSave={() => save()}
      onDiscard={() => discardDoc(docKey)}
      previewPath={meta.preview}
      previewFocus={focus}
      actions={
        <>
          <HistoryButton
            kind="document"
            refId={docKey}
            onRestore={(v) => {
              setDocDraft(docKey, mergeDoc(docKey, SEED_DOCS[docKey], v.data));
              toast("Earlier version loaded — save to publish it");
            }}
          />
          <Button
            variant="ghost"
            title="Put back the content the site launched with"
            onClick={async () => {
              const ok = await confirmDialog({
                title: "Reset to the original?",
                body: `Loads the content “${meta.title}” launched with into the editor. Nothing changes on the site until you save.`,
                confirm: "Load original",
              });
              if (ok) {
                resetDocToSeed(docKey);
                toast("Original loaded — save to publish it");
              }
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            Original
          </Button>
        </>
      }
    >
      {sections.length > 1 ? (
        <nav aria-label="Sections of this page" className="mb-6 flex flex-wrap gap-1.5">
          {simple.length ? (
            <a href="#sec-general" className="type-micro border border-[#DEDAD3] px-2.5 py-1.5 text-[#2A2926] hover:border-[#2A2926]">
              General
            </a>
          ) : null}
          {sections.map((k) => (
            <a key={k} href={`#sec-${k}`} onClick={(e) => { e.preventDefault(); document.getElementById(`sec-${k}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className="type-micro border border-[#DEDAD3] px-2.5 py-1.5 text-[#2A2926] hover:border-[#2A2926]">
              {labelFor([docKey, k])}
            </a>
          ))}
        </nav>
      ) : null}

      <div className="flex flex-col gap-10">
        {simple.length ? (
          <section id="sec-general" className="flex scroll-mt-24 flex-col gap-5">
            {sections.length ? <h2 className="text-[18px] tracking-[-0.01em] text-[#2A2926]">General</h2> : null}
            {simple.map((k) => (
              <Field key={k} path={[docKey, k]} value={draft[k]} template={seed[k]} siblings={keys} onChange={(v) => set(k, v)} />
            ))}
          </section>
        ) : null}
        {sections.map((k) => (
          <section
            key={k}
            id={`sec-${k}`}
            onFocusCapture={() => ON_PAGE[docKey]?.[k] && setFocus(ON_PAGE[docKey]![k])}
            onMouseDown={() => ON_PAGE[docKey]?.[k] && setFocus(ON_PAGE[docKey]![k])}
            className="flex scroll-mt-24 flex-col gap-5 border-t border-[#DEDAD3] pt-8"
          >
            {isObj(seed[k] ?? draft[k]) ? <h2 className="text-[18px] tracking-[-0.01em] text-[#2A2926]">{labelFor([docKey, k])}</h2> : null}
            <Field path={[docKey, k]} value={draft[k]} template={seed[k]} siblings={keys} depth={0} onChange={(v) => set(k, v)} />
          </section>
        ))}
      </div>
    </EditorLayout>
  );
};
