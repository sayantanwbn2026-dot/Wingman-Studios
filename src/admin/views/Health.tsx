import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";
import React, { useMemo, useState } from "react";
import { jumpTo } from "../focus";
import { runHealthCheck, type Issue } from "../health";
import { useStore } from "../store";
import { Button, cx } from "../ui";

/* The content health check, as a list to work through: broken links, links
   to drafts, missing search titles and picture descriptions, placeholder
   text. Each one opens the field that fixes it. It re-checks as you edit. */

export const useHealth = () => {
  const docs = useStore((s) => s.docs);
  const projects = useStore((s) => s.projects);
  return useMemo(() => runHealthCheck(), [docs, projects]);
};

export const Health: React.FC = () => {
  const issues = useHealth();
  const [show, setShow] = useState<"all" | Issue["level"]>("all");
  const errors = issues.filter((i) => i.level === "error").length;
  const warnings = issues.length - errors;
  const list = show === "all" ? issues : issues.filter((i) => i.level === show);

  return (
    <div className="mx-auto w-full max-w-[1000px] px-5 pb-24 pt-8 min-[1024px]:px-8">
      <div className="flex flex-col gap-1 border-b border-[#DEDAD3] pb-6">
        <span className="type-micro text-[#6E6B64]">Tools</span>
        <h1 className="text-[28px] leading-tight tracking-[-0.02em] text-[#2A2926]">Health check</h1>
        <p className="type-body max-w-[64ch] text-[#6E6B64]">
          Reads every page, project and setting (including unsaved edits) for broken links, links to drafts, missing search titles and picture descriptions, and leftover placeholder text.
        </p>
      </div>

      {issues.length ? (
        <div className="flex flex-wrap items-center gap-2 pt-6">
          {(
            [
              ["all", `All (${issues.length})`],
              ["error", `Needs fixing (${errors})`],
              ["warning", `Worth a look (${warnings})`],
            ] as const
          ).map(([k, l]) => (
            <Button key={k} size="sm" variant={show === k ? "primary" : "secondary"} onClick={() => setShow(k)}>
              {l}
            </Button>
          ))}
        </div>
      ) : (
        <div className="mt-8 flex items-center gap-3 border border-[#DEDAD3] bg-[#FBFAF7] px-4 py-4">
          <CheckCircle2 className="h-5 w-5 text-[#52694F]" strokeWidth={1.5} />
          <p className="type-body text-[#2A2926]">All clear. Nothing broken, nothing missing.</p>
        </div>
      )}

      <ul className="flex flex-col pt-4">
        {list.map((i, n) => (
          <li key={n + i.title + (i.at?.key ?? "")} className="flex items-start gap-3 border-b border-[#DEDAD3] py-4">
            {i.level === "error" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9A4B3C]" strokeWidth={1.5} aria-label="Needs fixing" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8A867E]" strokeWidth={1.5} aria-label="Worth a look" />
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className={cx("type-small break-words", i.level === "error" ? "text-[#2A2926]" : "text-[#2A2926]")}>{i.title}</p>
              <p className="type-small break-words text-[#6E6B64]">{i.detail}</p>
              {i.at ? (
                <p className="type-micro text-[#6E6B64]">
                  {i.at.owner} › {i.at.crumb}
                </p>
              ) : null}
            </div>
            {i.at ? (
              <Button size="sm" onClick={() => jumpTo(i.at!.route, i.at!.key)}>
                Fix
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
};
