import { ArrowRight, Replace as ReplaceIcon } from "lucide-react";
import React, { useMemo, useState } from "react";
import { jumpTo } from "../focus";
import { applyEdits, textLeaves, type Loc } from "../locate";
import { useStore } from "../store";
import { Button, FieldShell, TextInput, Toggle, cx, toast } from "../ui";
import { go } from "./router";

/* Find & replace across the whole site: a phone number, a price, a client's
   new name, an old email — every page, collection, setting and project at
   once. Changes go into the drafts; nothing is live until it's published
   from Review changes. */

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const Replace: React.FC = () => {
  const docs = useStore((s) => s.docs);
  const projects = useStore((s) => s.projects);
  const [find, setFind] = useState("");
  const [repl, setRepl] = useState("");
  const [matchCase, setMatchCase] = useState(false);
  const [whole, setWhole] = useState(false);
  const [off, setOff] = useState<Set<string>>(new Set());

  const re = useMemo(() => {
    if (!find) return null;
    const body = whole ? `(?<![\\p{L}\\p{N}])${escapeRe(find)}(?![\\p{L}\\p{N}])` : escapeRe(find);
    return new RegExp(body, `gu${matchCase ? "" : "i"}`);
  }, [find, matchCase, whole]);

  const hits = useMemo(() => {
    if (!re) return [] as { loc: Loc; count: number; next: string }[];
    return textLeaves()
      .map((loc) => {
        const v = String(loc.value);
        const count = (v.match(re) ?? []).length;
        return { loc, count, next: count ? v.replace(re, () => repl) : v };
      })
      .filter((h) => h.count > 0);
    // docs/projects: recompute when the content changes too.
  }, [re, repl, docs, projects]);

  const id = (l: Loc) => `${l.ref}:${l.key}`;
  const chosen = hits.filter((h) => !off.has(id(h.loc)));
  const total = chosen.reduce((n, h) => n + h.count, 0);
  const groups = useMemo(() => {
    const m = new Map<string, typeof hits>();
    for (const h of hits) m.set(h.loc.owner, [...(m.get(h.loc.owner) ?? []), h]);
    return [...m.entries()];
  }, [hits]);

  const apply = () => {
    if (!chosen.length) return;
    applyEdits(chosen.map((h) => ({ loc: h.loc, value: h.next })));
    const places = new Set(chosen.map((h) => h.loc.owner)).size;
    toast(`Replaced ${total} time${total === 1 ? "" : "s"} in ${places} place${places === 1 ? "" : "s"} — review and publish`);
    setOff(new Set());
    go("/changes");
  };

  const mark = (v: string) => {
    if (!re) return v;
    const parts: React.ReactNode[] = [];
    let last = 0;
    v.replace(re, (m, ...args) => {
      const at = args[args.length - 2] as number;
      parts.push(v.slice(last, at), <mark key={at} className="cms-hit">{m}</mark>);
      last = at + m.length;
      return m;
    });
    parts.push(v.slice(last));
    return parts;
  };

  return (
    <div className="mx-auto w-full max-w-[1000px] px-5 pb-24 pt-8 min-[1024px]:px-8">
      <div className="flex flex-col gap-1 border-b border-[#DEDAD3] pb-6">
        <span className="type-micro text-[#6E6B64]">Tools</span>
        <h1 className="text-[28px] leading-tight tracking-[-0.02em] text-[#2A2926]">Find & replace</h1>
        <p className="type-body max-w-[64ch] text-[#6E6B64]">
          Change a word, a price, a name or an email everywhere at once. Untick anything that should stay. Replacing only changes the drafts — publish them from Review changes.
        </p>
      </div>

      <div className="grid grid-cols-1 items-end gap-4 pt-6 min-[760px]:grid-cols-[1fr_auto_1fr]">
        <FieldShell label="Find" htmlFor="fr-find">
          <TextInput id="fr-find" value={find} onChange={(e) => (setFind(e.target.value), setOff(new Set()))} placeholder="e.g. hello@wingman.studio" autoFocus />
        </FieldShell>
        <ArrowRight className="mb-3 hidden h-4 w-4 text-[#6E6B64] min-[760px]:block" strokeWidth={1.5} />
        <FieldShell label="Replace with" htmlFor="fr-repl">
          <TextInput id="fr-repl" value={repl} onChange={(e) => setRepl(e.target.value)} placeholder="Leave empty to remove it" />
        </FieldShell>
      </div>
      <div className="flex flex-wrap items-center gap-6 pt-4">
        <Toggle checked={matchCase} onChange={setMatchCase} label="Match capitals" />
        <Toggle checked={whole} onChange={setWhole} label="Whole words only" />
        <span className="type-small ml-auto text-[#6E6B64]">
          {find ? `${hits.reduce((n, h) => n + h.count, 0)} matches in ${hits.length} fields` : "Type something to find"}
        </span>
        <Button variant="primary" disabled={!total} onClick={apply}>
          <ReplaceIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
          Replace {total || ""}
        </Button>
      </div>

      <div className="flex flex-col gap-8 pt-8">
        {groups.map(([owner, list]) => (
          <section key={owner} className="flex flex-col">
            <div className="flex items-baseline justify-between border-b border-[#DEDAD3] pb-2">
              <h2 className="text-[17px] tracking-[-0.01em] text-[#2A2926]">{owner}</h2>
              <button
                type="button"
                className="type-micro cursor-pointer text-[#6E6B64] hover:text-[#2A2926]"
                onClick={() => {
                  const ids = list.map((h) => id(h.loc));
                  const allOn = ids.every((x) => !off.has(x));
                  const next = new Set(off);
                  ids.forEach((x) => (allOn ? next.add(x) : next.delete(x)));
                  setOff(next);
                }}
              >
                {list.every((h) => !off.has(id(h.loc))) ? "Untick all" : "Tick all"}
              </button>
            </div>
            <ul className="flex flex-col">
              {list.map((h) => {
                const on = !off.has(id(h.loc));
                return (
                  <li key={id(h.loc)} className={cx("flex items-start gap-3 border-b border-[#DEDAD3] py-3", !on && "opacity-50")}>
                    <input
                      type="checkbox"
                      checked={on}
                      aria-label={`Replace in ${h.loc.owner} › ${h.loc.crumb}`}
                      onChange={() => {
                        const next = new Set(off);
                        if (on) next.add(id(h.loc));
                        else next.delete(id(h.loc));
                        setOff(next);
                      }}
                      className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#2A2926]"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <button type="button" onClick={() => jumpTo(h.loc.route, h.loc.key)} className="type-micro w-fit cursor-pointer text-left text-[#6E6B64] underline-offset-4 hover:text-[#2A2926] hover:underline">
                        {h.loc.crumb}
                      </button>
                      <p className="type-small line-clamp-3 break-words text-[#2A2926]">{mark(String(h.loc.value))}</p>
                      {on ? <p className="type-small line-clamp-3 break-words text-[#52694F]">→ {h.next || "(empty)"}</p> : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {find && !hits.length ? <p className="type-body text-[#6E6B64]">No field contains “{find}”.</p> : null}
      </div>
    </div>
  );
};
