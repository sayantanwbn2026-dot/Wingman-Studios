import { CornerDownLeft, Search as SearchIcon } from "lucide-react";
import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { DocKey } from "../../cms/seed";
import { jumpTo } from "../focus";
import { textLeaves } from "../locate";
import { DOCS } from "../schema";
import { getState } from "../store";
import { cx } from "../ui";
import { go } from "./router";

/* Search everything (Ctrl/⌘ + K): every word on every page, collection,
   setting and project, plus every screen. Pick a result to open its editor
   with the cursor in that exact field. */

let open = false;
const subs = new Set<() => void>();
export const openSearch = () => {
  open = true;
  subs.forEach((f) => f());
};
const closeSearch = () => {
  open = false;
  subs.forEach((f) => f());
};
const useOpen = () =>
  useSyncExternalStore(
    (l) => {
      subs.add(l);
      return () => {
        subs.delete(l);
      };
    },
    () => open,
    () => false
  );

interface Result {
  id: string;
  title: string;
  where: string;
  snippet?: { before: string; hit: string; after: string };
  run: () => void;
}

const SCREENS: [string, string][] = [
  ["/", "Overview"],
  ["/changes", "Review changes"],
  ["/health", "Health check"],
  ["/replace", "Find & replace"],
  ["/leads", "Leads"],
  ["/clients", "Client work"],
  ["/invoices", "Invoices"],
  ["/invoices/details", "Billing details"],
  ["/projects", "Projects"],
  ["/media", "Media"],
  ["/editors", "Editors & account"],
];

function snippetOf(text: string, q: string) {
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return { before: text.slice(0, 110), hit: "", after: text.length > 110 ? "…" : "" };
  const start = Math.max(0, i - 48);
  return {
    before: (start > 0 ? "…" : "") + text.slice(start, i),
    hit: text.slice(i, i + q.length),
    after: text.slice(i + q.length, i + q.length + 70) + (i + q.length + 70 < text.length ? "…" : ""),
  };
}

export const SearchPalette: React.FC = () => {
  const isOpen = useOpen();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement | null>(null);
  const list = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) closeSearch();
        else openSearch();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setSel(0);
      window.setTimeout(() => input.current?.select(), 0);
    }
  }, [isOpen]);

  const results = useMemo<Result[]>(() => {
    if (!isOpen) return [];
    const query = q.trim();
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const has = (t: string) => terms.every((x) => t.toLowerCase().includes(x));
    const s = getState();
    const screens: Result[] = [
      ...SCREENS.map(([to, title]) => ({ id: `s:${to}`, title, where: "Screen", run: () => go(to) })),
      ...(Object.keys(DOCS) as DocKey[]).map((k) => ({ id: `d:${k}`, title: DOCS[k].title, where: DOCS[k].group, run: () => go(`/doc/${k}`) })),
      ...s.projects.map((p) => ({ id: `p:${p.id}`, title: p.data.title || "Untitled project", where: `Project · /work/${p.slug}`, run: () => go(`/projects/${p.id}`) })),
    ];
    if (!terms.length) return screens.slice(0, 12);
    const hitScreens = screens.filter((r) => has(`${r.title} ${r.where}`));
    const content: Result[] = [];
    for (const l of textLeaves()) {
      const v = String(l.value);
      if (!v || !has(`${v} ${l.owner} ${l.crumb}`)) continue;
      // Highlight the first term that appears in the text itself.
      const shown = terms.find((t) => v.toLowerCase().includes(t)) ?? "";
      content.push({
        id: `c:${l.ref}:${l.key}`,
        title: `${l.owner} › ${l.crumb}`,
        where: l.group,
        snippet: snippetOf(v, shown),
        run: () => jumpTo(l.route, l.key),
      });
      if (content.length >= 80) break;
    }
    return [...hitScreens.slice(0, 6), ...content];
  }, [isOpen, q]);

  useEffect(() => setSel(0), [q]);
  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-i="${sel}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  if (!isOpen) return null;
  const choose = (r?: Result) => {
    if (!r) return;
    closeSearch();
    r.run();
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-start justify-center bg-[#0D0D0C]/45 p-4 pt-[10vh]" onMouseDown={(e) => e.target === e.currentTarget && closeSearch()}>
      <div role="dialog" aria-modal="true" aria-label="Search everything" className="flex max-h-[76vh] w-full max-w-[720px] flex-col border border-[#DEDAD3] bg-[#F5F3EF] shadow-[0_24px_80px_rgba(13,13,12,0.25)]">
        <div className="flex items-center gap-3 border-b border-[#DEDAD3] px-4">
          <SearchIcon className="h-4 w-4 shrink-0 text-[#6E6B64]" strokeWidth={1.5} />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") closeSearch();
              else if (e.key === "ArrowDown") (e.preventDefault(), setSel((i) => Math.min(results.length - 1, i + 1)));
              else if (e.key === "ArrowUp") (e.preventDefault(), setSel((i) => Math.max(0, i - 1)));
              else if (e.key === "Enter") (e.preventDefault(), choose(results[sel]));
            }}
            autoFocus
            placeholder="Search every page, project and setting…"
            aria-label="Search"
            role="combobox"
            aria-expanded="true"
            aria-controls="cms-search-results"
            aria-activedescendant={results[sel] ? `cms-sr-${sel}` : undefined}
            className="h-14 min-w-0 flex-1 bg-transparent text-[17px] text-[#2A2926] outline-none placeholder:text-[#A9A59D]"
          />
          <kbd className="type-micro border border-[#DEDAD3] px-1.5 py-0.5 text-[#6E6B64]">Esc</kbd>
        </div>
        <ul ref={list} id="cms-search-results" role="listbox" className="min-h-0 flex-1 overflow-y-auto py-1">
          {results.map((r, i) => (
            <li
              key={r.id}
              id={`cms-sr-${i}`}
              data-i={i}
              role="option"
              aria-selected={i === sel}
              onMouseMove={() => setSel(i)}
              onClick={() => choose(r)}
              className={cx("flex cursor-pointer items-start justify-between gap-4 px-4 py-2.5", i === sel ? "bg-[#ECE9E3]" : "")}
            >
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="type-small truncate text-[#2A2926]">{r.title}</span>
                {r.snippet ? (
                  <span className="type-small line-clamp-2 text-[#6E6B64]">
                    {r.snippet.before}
                    {r.snippet.hit ? <mark className="cms-hit">{r.snippet.hit}</mark> : null}
                    {r.snippet.after}
                  </span>
                ) : null}
              </span>
              <span className="type-micro flex shrink-0 items-center gap-2 pt-0.5 text-[#6E6B64]">
                {r.where}
                {i === sel ? <CornerDownLeft className="h-3 w-3" strokeWidth={1.5} /> : null}
              </span>
            </li>
          ))}
          {!results.length ? <li className="type-small px-4 py-6 text-[#6E6B64]">Nothing matches “{q}”.</li> : null}
        </ul>
        <div className="type-micro flex gap-4 border-t border-[#DEDAD3] px-4 py-2 text-[#6E6B64]">
          <span>↑↓ to move</span>
          <span>Enter to open</span>
          <span className="ml-auto">Ctrl/⌘ + K anywhere</span>
        </div>
      </div>
    </div>
  );
};
