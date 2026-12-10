import { useSyncExternalStore } from "react";
import { go } from "./views/router";

/* Jump to a field: open its screen, unfold the list item, tab or page
   section that holds it, scroll it into view, put the cursor in it and
   flash it. Editors that fold things away read the pending target and open
   the right part. */

let pending: string | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const usePendingFocus = () =>
  useSyncExternalStore(
    (l) => {
      subs.add(l);
      return () => {
        subs.delete(l);
      };
    },
    () => pending,
    () => null
  );

const sel = (key: string) => `[data-cms-path="${CSS.escape(key)}"]`;

function find(key: string, exactOnly: boolean): HTMLElement | null {
  const parts = key.split(".");
  const min = exactOnly ? parts.length : 2;
  for (let n = parts.length; n >= min; n--) {
    const el = document.querySelector<HTMLElement>(sel(parts.slice(0, n).join(".")));
    if (el) return el;
  }
  return null;
}

function reveal(el: HTMLElement) {
  el.scrollIntoView({ block: "center", behavior: "smooth" });
  const input = el.querySelector<HTMLElement>("input:not([type=hidden]), textarea, select, button");
  input?.focus({ preventScroll: true });
  el.setAttribute("data-cms-flash", "");
  window.setTimeout(() => el.removeAttribute("data-cms-flash"), 1800);
}

export function jumpTo(route: string, key: string) {
  pending = key;
  emit();
  if (window.location.hash.replace(/^#/, "") !== route) go(route);
  const t0 = performance.now();
  const tick = () => {
    const waited = performance.now() - t0;
    // Give folded lists a moment to open before settling for the nearest
    // enclosing field.
    const el = find(key, waited < 700);
    if (el) {
      reveal(el);
      pending = null;
      emit();
      return;
    }
    if (waited < 4000) window.setTimeout(tick, 60);
    else {
      pending = null;
      emit();
    }
  };
  window.setTimeout(tick, 40);
}

/** If the pending target sits inside the list at `listKey`, its index. */
export function pendingIndexIn(target: string | null, listKey: string): number | null {
  if (!target || !target.startsWith(`${listKey}.`)) return null;
  const i = Number(target.slice(listKey.length + 1).split(".")[0]);
  return Number.isInteger(i) ? i : null;
}
