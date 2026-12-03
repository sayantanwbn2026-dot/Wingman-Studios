import { ExternalLink, Monitor, RotateCw, Smartphone } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { previewContent, useStore } from "../store";
import { IconButton, cx } from "../ui";

/* The live preview: the real site in a frame, re-rendered with the unsaved
   draft as you type. Nothing here is published until you save. */
export const Preview: React.FC<{ path: string; focus?: string }> = ({ path, focus }) => {
  const frame = useRef<HTMLIFrameElement | null>(null);
  const [device, setDevice] = useState<"desktop" | "phone">("desktop");
  const [nonce, setNonce] = useState(0);
  // Re-send whenever any draft changes.
  const docs = useStore((s) => s.docs);
  const projects = useStore((s) => s.projects);

  useEffect(() => {
    try {
      sessionStorage.setItem("wingman_preloader_seen", "1");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const send = () => frame.current?.contentWindow?.postMessage({ type: "wingman:preview", content: previewContent() }, window.location.origin);
    const t = window.setTimeout(send, 180);
    const onMsg = (e: MessageEvent) => {
      if (e.origin === window.location.origin && (e.data as { type?: string })?.type === "wingman:preview-ready") send();
    };
    window.addEventListener("message", onMsg);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("message", onMsg);
    };
  }, [docs, projects, nonce]);

  // Follow the editor: scroll the page to the part being edited.
  useEffect(() => {
    if (!focus) return;
    const t = window.setTimeout(
      () => frame.current?.contentWindow?.postMessage({ type: "wingman:scroll", id: focus }, window.location.origin),
      250
    );
    return () => window.clearTimeout(t);
  }, [focus, nonce]);

  const src = `${path}${path.includes("?") ? "&" : "?"}cms-preview=1`;
  return (
    <div className="flex h-full min-h-0 flex-col border-l border-[#DEDAD3] bg-[#ECE9E3]">
      <div className="flex items-center justify-between gap-2 border-b border-[#DEDAD3] bg-[#F5F3EF] px-3 py-1.5">
        <span className="type-micro flex items-center gap-2 text-[#6E6B64]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#8E9A8B]" />
          Live preview · {path}
        </span>
        <span className="flex items-center">
          <IconButton label="Desktop width" onClick={() => setDevice("desktop")} className={cx(device === "desktop" && "bg-[#DEDAD3] text-[#2A2926]")}>
            <Monitor className="h-3.5 w-3.5" strokeWidth={1.5} />
          </IconButton>
          <IconButton label="Phone width" onClick={() => setDevice("phone")} className={cx(device === "phone" && "bg-[#DEDAD3] text-[#2A2926]")}>
            <Smartphone className="h-3.5 w-3.5" strokeWidth={1.5} />
          </IconButton>
          <IconButton label="Reload preview" onClick={() => setNonce((n) => n + 1)}>
            <RotateCw className="h-3.5 w-3.5" strokeWidth={1.5} />
          </IconButton>
          <a href={path} target="_blank" rel="noreferrer" title="Open the live page" className="flex h-8 w-8 items-center justify-center text-[#6E6B64] hover:bg-[#DEDAD3] hover:text-[#2A2926]">
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
        </span>
      </div>
      <div className="flex min-h-0 flex-1 justify-center overflow-hidden p-3">
        <iframe
          key={`${src}-${nonce}`}
          ref={frame}
          src={src}
          title="Live preview"
          className={cx("h-full border border-[#DEDAD3] bg-[#F5F3EF] transition-[width] duration-300", device === "phone" ? "w-[390px]" : "w-full")}
        />
      </div>
    </div>
  );
};
