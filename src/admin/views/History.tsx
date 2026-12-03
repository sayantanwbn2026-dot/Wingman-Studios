import { History as HistoryIcon } from "lucide-react";
import React, { useEffect, useState } from "react";
import { listVersions, type Version } from "../store";
import { Button, Modal, errorText, timeAgo } from "../ui";

/* Every save keeps the version before it. Restoring puts that version into
   the editor as unsaved changes, so you can look before you save. */
export const HistoryButton: React.FC<{ kind: "document" | "project"; refId: string; onRestore: (v: Version) => void }> = ({ kind, refId, onRestore }) => {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<Version[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setRows(null);
    setErr(null);
    listVersions(kind, refId)
      .then(setRows)
      .catch((e) => setErr(errorText(e)));
  }, [open, kind, refId]);

  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)} title="Earlier versions">
        <HistoryIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
        History
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Earlier versions">
        <p className="type-small pb-4 text-[#6E6B64]">The last 40 saves. Restoring loads a version into the editor — nothing changes on the site until you save.</p>
        {err ? <p className="type-small text-[#9A4B3C]">{err}</p> : null}
        {!rows && !err ? <p className="type-small text-[#6E6B64]">Loading…</p> : null}
        {rows && !rows.length ? <p className="type-small text-[#6E6B64]">No earlier versions yet — they appear after the first save.</p> : null}
        <ol className="flex flex-col border-t border-[#DEDAD3]">
          {rows?.map((v) => (
            <li key={v.id} className="flex items-center justify-between gap-3 border-b border-[#DEDAD3] py-3">
              <span className="flex flex-col">
                <span className="type-small text-[#2A2926]">{new Date(v.created_at).toLocaleString()}</span>
                <span className="type-micro text-[#6E6B64]">
                  {timeAgo(v.created_at)}
                  {kind === "project" && v.slug ? ` · /work/${v.slug}` : ""}
                  {kind === "project" && v.published === false ? " · draft" : ""}
                </span>
              </span>
              <Button
                size="sm"
                onClick={() => {
                  onRestore(v);
                  setOpen(false);
                }}
              >
                Restore
              </Button>
            </li>
          ))}
        </ol>
      </Modal>
    </>
  );
};
