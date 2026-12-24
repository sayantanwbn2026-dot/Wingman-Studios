import React, { useEffect, useState, useSyncExternalStore } from "react";
import { useContent } from "../cms/content";

/* Search, ⌘K / Ctrl K anywhere (or "Search" in the header and menu). This is
   only the switch: the palette (SearchDialog) is its own file, fetched the
   first time it is wanted or once the site is idle. */

let isOpen = false;
const listeners = new Set<() => void>();
const setOpen = (v: boolean) => {
  isOpen = v;
  listeners.forEach((l) => l());
};
export const openSearch = () => setOpen(true);
const useOpen = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => isOpen,
    () => false
  );

type Dialog = typeof import("./SearchDialog").SearchDialog;
let dialog: Dialog | null = null;
export const loadSearch = () =>
  import("./SearchDialog").then((m) => {
    dialog = m.SearchDialog;
  });

export const CommandPalette: React.FC = () => {
  const open = useOpen();
  const show = useContent().ui.command.show;
  const [, arrived] = useState(0);

  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!isOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [show]);

  useEffect(() => {
    if (!open || dialog) return;
    loadSearch().then(
      () => arrived((n) => n + 1),
      () => setOpen(false)
    );
  }, [open]);

  // The page holds still behind the palette.
  useEffect(() => {
    if (!open) return;
    window.__lenis?.stop();
    return () => window.__lenis?.start();
  }, [open]);

  const Dialog = dialog;
  return show && Dialog ? <Dialog open={open} setOpen={setOpen} /> : null;
};
