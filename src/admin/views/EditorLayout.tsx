import { Eye, EyeOff } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Button, cx } from "../ui";
import { Preview } from "./Preview";

/* Shared frame for every editor: the title and save bar across the top, the
   form on the left and (on wide screens) the live preview on the right.
   Ctrl/Cmd+S saves. */
export const EditorLayout: React.FC<{
  eyebrow: string;
  title: string;
  description?: string;
  dirty: boolean;
  saving: boolean;
  status?: string;
  onSave: () => void;
  onDiscard: () => void;
  actions?: React.ReactNode;
  previewPath?: string;
  /** An element id on the page for the preview to scroll to. */
  previewFocus?: string;
  children: React.ReactNode;
}> = ({ eyebrow, title, description, dirty, saving, status, onSave, onDiscard, actions, previewPath, previewFocus, children }) => {
  const [showPreview, setShowPreview] = useState(() => {
    try {
      return localStorage.getItem("wingman_cms_preview") !== "0";
    } catch {
      return true;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("wingman_cms_preview", showPreview ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [showPreview]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty && !saving) onSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dirty, saving, onSave]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-[#DEDAD3] bg-[#F5F3EF]/95 px-5 py-3 backdrop-blur min-[1024px]:px-8">
        <div className="flex min-w-0 flex-col">
          <span className="type-micro text-[#6E6B64]">{eyebrow}</span>
          <h1 className="truncate text-[22px] leading-tight tracking-[-0.02em] text-[#2A2926]">{title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={cx("type-micro mr-2 flex items-center gap-2", dirty ? "text-[#2A2926]" : "text-[#6E6B64]")}>
            <span className={cx("h-1.5 w-1.5 rounded-full", dirty ? "bg-[#2A2926]" : "bg-[#8E9A8B]")} />
            {saving ? "Saving…" : dirty ? "Unsaved changes" : status || "All changes saved"}
          </span>
          {actions}
          {previewPath ? (
            <span className="hidden min-[1200px]:inline-flex">
              <Button variant="ghost" onClick={() => setShowPreview((v) => !v)} title="Show or hide the live preview">
                {showPreview ? <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} /> : <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />}
                Preview
              </Button>
            </span>
          ) : null}
          <Button variant="ghost" onClick={onDiscard} disabled={!dirty || saving}>
            Discard
          </Button>
          <Button variant="primary" onClick={onSave} disabled={!dirty || saving} title="Save (Ctrl/⌘ + S)">
            {saving ? "Saving…" : "Save & publish"}
          </Button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <div className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[820px] px-5 pb-24 pt-6 min-[1024px]:px-8">
            {description ? <p className="type-body pb-6 text-[#6E6B64]">{description}</p> : null}
            {children}
          </div>
        </div>
        {previewPath && showPreview ? (
          <div className="hidden w-[46%] max-w-[880px] shrink-0 min-[1200px]:block">
            <Preview path={previewPath} focus={previewFocus} />
          </div>
        ) : null}
      </div>
    </div>
  );
};
