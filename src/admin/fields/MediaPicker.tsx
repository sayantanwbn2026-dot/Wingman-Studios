import { Check, Copy, ImagePlus, Link2, Trash2, Upload } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { smallImage } from "../../cms/images";
import { deleteMedia, imagesInUse, listMedia, uploadMedia, type MediaFile } from "../store";
import { Button, TextInput, confirmDialog, cx, errorText, toast } from "../ui";

const isVideo = (url: string, type = "") => /video\//.test(type) || /\.(mp4|webm|mov)(\?|$)/i.test(url);

/** Upload one or more files; returns the uploaded files. Used by drop zones. */
export async function uploadFiles(files: FileList | File[], onProgress?: (n: number, of: number) => void) {
  const list = Array.from(files);
  const done: MediaFile[] = [];
  for (let i = 0; i < list.length; i++) {
    onProgress?.(i, list.length);
    done.push(await uploadMedia(list[i]));
  }
  onProgress?.(list.length, list.length);
  return done;
}

/* The media library, as a grid. In pick mode, clicking a file chooses it. */
export const MediaGrid: React.FC<{
  accept: "image" | "video" | "any";
  onPick?: (url: string) => void;
  current?: string;
}> = ({ accept, onPick, current }) => {
  const [files, setFiles] = useState<MediaFile[] | null>(null);
  const [tab, setTab] = useState<"uploads" | "site">("uploads");
  const [busy, setBusy] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const input = useRef<HTMLInputElement | null>(null);

  const load = useCallback(() => {
    listMedia()
      .then(setFiles)
      .catch((e) => {
        setFiles([]);
        toast(errorText(e), "error");
      });
  }, []);
  useEffect(load, [load]);

  const doUpload = async (list: FileList | File[]) => {
    if (!list.length) return;
    try {
      const up = await uploadFiles(list, (n, of) => setBusy(n < of ? `Uploading ${n + 1} of ${of}…` : null));
      toast(up.length > 1 ? `${up.length} files uploaded` : "Uploaded");
      load();
      if (onPick && up.length === 1) onPick(up[0].url);
    } catch (e) {
      toast(errorText(e), "error");
    } finally {
      setBusy(null);
    }
  };

  const remove = async (f: MediaFile) => {
    const ok = await confirmDialog({
      title: "Delete this file?",
      body: "Anything on the site still pointing at it will show an empty space. This can't be undone.",
      confirm: "Delete file",
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteMedia(f.path);
      setFiles((x) => (x ?? []).filter((y) => y.path !== f.path));
      toast("File deleted");
    } catch (e) {
      toast(errorText(e), "error");
    }
  };

  const wants = (u: string, type?: string) => accept === "any" || (accept === "video" ? isVideo(u, type) : !isVideo(u, type));
  const uploads = (files ?? []).filter((f) => wants(f.url, f.type));
  const siteImages = accept === "video" ? [] : imagesInUse();

  return (
    <div className="flex flex-col gap-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          doUpload(e.dataTransfer.files);
        }}
        className={cx(
          "flex flex-col items-center justify-center gap-3 border border-dashed px-4 py-7 text-center transition-colors",
          drag ? "border-[#2A2926] bg-[#ECE9E3]" : "border-[#C9C4BB]"
        )}
      >
        <Upload className="h-5 w-5 text-[#6E6B64]" strokeWidth={1.5} />
        <p className="type-small text-[#2A2926]">{busy ?? "Drop files here, or"}</p>
        {!busy ? (
          <Button variant="primary" size="sm" onClick={() => input.current?.click()}>
            Choose files
          </Button>
        ) : null}
        <p className="type-small text-[#6E6B64]">Photos are resized to 2400px and saved as WebP. Videos: MP4, up to 50 MB.</p>
        <input
          ref={input}
          type="file"
          multiple
          hidden
          accept={accept === "image" ? "image/*" : accept === "video" ? "video/mp4,video/webm" : "image/*,video/mp4,video/webm,application/pdf"}
          onChange={(e) => e.target.files && doUpload(e.target.files)}
        />
      </div>

      {onPick ? (
        <div className="flex gap-2">
          <TextInput placeholder="…or paste a link to an image or video" value={url} onChange={(e) => setUrl(e.target.value)} />
          <Button variant="secondary" disabled={!/^(https?:\/\/|\/)/.test(url)} onClick={() => onPick(url.trim())}>
            <Link2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            Use link
          </Button>
        </div>
      ) : null}

      {siteImages.length ? (
        <div className="flex gap-1 border-b border-[#DEDAD3]">
          {(["uploads", "site"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cx("type-micro -mb-px cursor-pointer border-b-2 px-3 pb-2.5 pt-1", tab === t ? "border-[#2A2926] text-[#2A2926]" : "border-transparent text-[#6E6B64] hover:text-[#2A2926]")}
            >
              {t === "uploads" ? `Uploads (${uploads.length})` : `Already on the site (${siteImages.length})`}
            </button>
          ))}
        </div>
      ) : null}

      {files === null ? (
        <p className="type-small text-[#6E6B64]">Loading files…</p>
      ) : tab === "uploads" && !uploads.length ? (
        <p className="type-small text-[#6E6B64]">Nothing uploaded yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 min-[640px]:grid-cols-3 min-[900px]:grid-cols-4">
          {(tab === "uploads" ? uploads.map((f) => ({ url: f.url, label: f.name, file: f })) : siteImages.map((u) => ({ url: u, label: u.split("/").pop()?.split("?")[0] ?? u, file: null }))).map((it) => {
            const chosen = current === it.url;
            const video = isVideo(it.url, it.file?.type);
            return (
              <div key={it.url} className={cx("group relative flex flex-col border bg-[#ECE9E3]", chosen ? "border-[#2A2926]" : "border-[#DEDAD3]")}>
                <button
                  type="button"
                  disabled={!onPick}
                  onClick={() => onPick?.(it.url)}
                  className={cx("relative block aspect-[4/3] w-full overflow-hidden bg-[#DEDAD3]", onPick ? "cursor-pointer" : "cursor-default")}
                  aria-label={onPick ? `Use ${it.label}` : it.label}
                >
                  {video ? (
                    <video src={it.url} muted preload="metadata" className="h-full w-full object-cover" />
                  ) : (
                    <img src={smallImage(it.url)} alt="" loading="lazy" className="h-full w-full object-cover" />
                  )}
                  {chosen ? (
                    <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center bg-[#2A2926] text-[#F5F3EF]">
                      <Check className="h-3.5 w-3.5" strokeWidth={2} />
                    </span>
                  ) : null}
                </button>
                <div className="flex items-center justify-between gap-1 px-2 py-1.5">
                  <span className="type-small min-w-0 truncate text-[#6E6B64]" title={it.label}>
                    {it.label}
                  </span>
                  <span className="flex shrink-0">
                    <button
                      type="button"
                      title="Copy link"
                      onClick={() => {
                        navigator.clipboard?.writeText(it.url);
                        setCopied(it.url);
                        window.setTimeout(() => setCopied(null), 1500);
                      }}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#6E6B64] hover:text-[#2A2926]"
                    >
                      {copied === it.url ? <Check className="h-3.5 w-3.5" strokeWidth={1.5} /> : <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />}
                    </button>
                    {it.file ? (
                      <button
                        type="button"
                        title="Delete"
                        onClick={() => remove(it.file!)}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#6E6B64] hover:text-[#9A4B3C]"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    ) : null}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {!files ? null : (
        <p className="type-small flex items-center gap-2 text-[#6E6B64]">
          <ImagePlus className="h-3.5 w-3.5" strokeWidth={1.5} />
          Tip: drop a file straight onto any image field to upload and use it in one go.
        </p>
      )}
    </div>
  );
};
