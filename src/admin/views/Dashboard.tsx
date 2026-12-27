import { ArrowUpRight, BriefcaseBusiness, FileText, Inbox, FolderKanban, GitCompareArrows, HeartPulse, Image, LayoutGrid, ReceiptText, Replace, Search, Settings2 } from "lucide-react";
import React from "react";
import type { DocKey } from "../../cms/seed";
import { DOCS } from "../schema";
import { isDocDirty, isProjectDirty, useStore } from "../store";
import { timeAgo } from "../ui";
import { useAgencySummary, money, useAgency } from "../agency";
import { useInvoiceSummary, useInvoices } from "../invoices";
import { useHealth } from "./Health";
import { go } from "./router";
import { openSearch } from "./Search";

/* Where an editor lands: what's what, what changed lately, and what's
   waiting to be saved. */
export const Dashboard: React.FC<{ me: string }> = ({ me }) => {
  const docs = useStore((s) => s.docs);
  const projects = useStore((s) => s.projects);
  const recent = [
    ...Object.entries(docs).map(([k, d]) => ({ when: d.updatedAt ?? "", title: DOCS[k as DocKey]?.title ?? k, to: `/doc/${k}`, kind: DOCS[k as DocKey]?.group ?? "" })),
    ...projects.map((p) => ({ when: p.updated_at ?? "", title: p.data.title, to: `/projects/${p.id}`, kind: "Project" })),
  ]
    .filter((x) => x.when)
    .sort((a, b) => (a.when < b.when ? 1 : -1))
    .slice(0, 8);
  const unsaved = [
    ...Object.keys(docs)
      .filter(isDocDirty)
      .map((k) => ({ title: DOCS[k as DocKey]?.title ?? k, to: `/doc/${k}` })),
    ...projects.filter((p) => isProjectDirty(p.id)).map((p) => ({ title: p.data.title, to: `/projects/${p.id}` })),
  ];

  const issues = useHealth();
  const errors = issues.filter((i) => i.level === "error").length;
  const ag = useAgencySummary();
  const agMissing = useAgency((s) => s.missing);
  const bills = useInvoiceSummary();
  const billsMissing = useInvoices((s) => s.missing);
  const tiles = [
    { icon: Inbox, title: "Leads", text: agMissing ? "Set up in Supabase to start" : `${ag.fresh.length} new · ${ag.due.length} follow-ups due · ${money(ag.pipeline)} open`, to: "/leads" },
    { icon: BriefcaseBusiness, title: "Client work", text: agMissing ? "Set up in Supabase to start" : `${ag.active.length} active · ${ag.toInvoice.length} to invoice · ${money(ag.unpaidTotal)} unpaid`, to: "/clients" },
    { icon: ReceiptText, title: "Invoices", text: billsMissing ? "Set up in Supabase to start" : `${bills.drafts} draft${bills.drafts === 1 ? "" : "s"} · ${bills.sent} waiting to be paid · ${bills.late} overdue`, to: "/invoices" },
    { icon: Search, title: "Search everything", text: "Any word on any page, in one jump (Ctrl/⌘ K)", to: "search" },
    { icon: GitCompareArrows, title: "Review changes", text: unsaved.length ? `${unsaved.length} waiting to be published` : "Nothing waiting — all saved", to: "/changes" },
    { icon: HeartPulse, title: "Health check", text: issues.length ? `${errors} to fix · ${issues.length - errors} worth a look` : "All clear", to: "/health" },
    { icon: Replace, title: "Find & replace", text: "Change a name, price or email everywhere", to: "/replace" },
    { icon: LayoutGrid, title: "Home page", text: "Sections, order, hero, showreel", to: "/doc/home" },
    { icon: FolderKanban, title: "Projects", text: `${projects.length} projects · page builder`, to: "/projects" },
    { icon: FileText, title: "Pages", text: "Work, services, about, contact, legal", to: "/doc/work" },
    { icon: Image, title: "Media", text: "Upload and manage images and video", to: "/media" },
    { icon: Settings2, title: "Studio & SEO", text: "Email, hours, social, search titles", to: "/doc/settings" },
  ];

  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 pb-24 pt-8 min-[1024px]:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DEDAD3] pb-6">
        <div className="flex flex-col gap-1">
          <span className="type-micro text-[#6E6B64]">Wingman Studio · CMS</span>
          <h1 className="text-[32px] leading-tight tracking-[-0.025em] text-[#2A2926]">Good to see you.</h1>
          <p className="type-body text-[#6E6B64]">Signed in as {me}. Everything on the site is editable from here; saving publishes straight away.</p>
        </div>
        <a href="/" target="_blank" rel="noreferrer" className="type-micro inline-flex h-10 items-center gap-2 border border-[#DEDAD3] px-4 text-[#2A2926] hover:border-[#2A2926]">
          View the site
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </a>
      </div>

      {unsaved.length ? (
        <div className="mt-6 border border-[#2A2926] bg-[#ECE9E3] px-4 py-3">
          <p className="type-small text-[#2A2926]">
            Unsaved changes in:{" "}
            {unsaved.map((u, i) => (
              <React.Fragment key={u.to}>
                {i ? ", " : ""}
                <button type="button" className="cursor-pointer underline underline-offset-4" onClick={() => go(u.to)}>
                  {u.title}
                </button>
              </React.Fragment>
            ))}
          </p>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 pt-8 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-3">
        {tiles.map((t) => (
          <button
            key={t.to}
            type="button"
            onClick={() => (t.to === "search" ? openSearch() : go(t.to))}
            className="group flex min-h-[150px] cursor-pointer flex-col justify-between gap-6 border border-[#DEDAD3] bg-[#FBFAF7] p-5 text-left transition-colors hover:border-[#2A2926] hover:bg-white"
          >
            <t.icon className="h-5 w-5 text-[#6E6B64] transition-colors group-hover:text-[#2A2926]" strokeWidth={1.5} />
            <span className="flex flex-col gap-1">
              <span className="text-[20px] tracking-[-0.015em] text-[#2A2926]">{t.title}</span>
              <span className="type-small text-[#6E6B64]">{t.text}</span>
            </span>
          </button>
        ))}
      </div>

      <section className="pt-12">
        <h2 className="type-micro border-b border-[#DEDAD3] pb-3 text-[#6E6B64]">Recently saved</h2>
        <ul className="flex flex-col">
          {recent.map((r) => (
            <li key={r.to + r.when}>
              <button type="button" onClick={() => go(r.to)} className="flex w-full cursor-pointer items-baseline justify-between gap-4 border-b border-[#DEDAD3] py-3 text-left hover:bg-[#ECE9E3]">
                <span className="type-small text-[#2A2926]">{r.title}</span>
                <span className="type-micro text-[#6E6B64]">
                  {r.kind} · {timeAgo(r.when)}
                </span>
              </button>
            </li>
          ))}
          {!recent.length ? <li className="type-small py-3 text-[#6E6B64]">Nothing saved yet.</li> : null}
        </ul>
      </section>

      <section className="grid grid-cols-1 gap-6 pt-12 min-[810px]:grid-cols-3">
        {[
          ["Edit", "Open a page or project, change anything. The preview on the right shows it on the real site as you type."],
          ["Save", "“Save & publish” (or Ctrl/⌘ + S) puts it live, or publish everything at once from Review changes. Unsaved work is also kept in this browser, so a closed tab loses nothing."],
          ["Undo", "Every save keeps the version before it. Open History in any editor to bring one back."],
        ].map(([h, t]) => (
          <div key={h} className="flex flex-col gap-2 border-t border-[#DEDAD3] pt-4">
            <span className="text-[17px] tracking-[-0.01em] text-[#2A2926]">{h}</span>
            <span className="type-small text-[#6E6B64]">{t}</span>
          </div>
        ))}
      </section>
    </div>
  );
};
