import { ArrowUpRight, Download, Mail, Plus, RefreshCw, Trash2 } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import {
  LEAD_STATUSES,
  addLead,
  useAgencySummary,
  deleteLead,
  leadToProject,
  leadsCsv,
  listActivity,
  loadAgency,
  logActivity,
  money,
  updateLead,
  useAgency,
  type Activity,
  type Lead,
  type LeadStatus,
} from "../agency";
import { Button, FieldShell, Modal, Select, TextArea, TextInput, confirmDialog, cx, errorText, timeAgo, toast } from "../ui";
import { go } from "./router";

/* Every enquiry in one place: briefs from the site land here as "New",
   manual ones (referrals, calls) can be added. Move each along the pipeline,
   note what happened, set the next step and its date — and when it's won,
   start the client project from it in one click. */

const label = (s: LeadStatus) => LEAD_STATUSES.find((x) => x.id === s)?.label ?? s;
const today = () => new Date().toISOString().slice(0, 10);
const OPEN: LeadStatus[] = ["new", "contacted", "call", "proposal"];

export const SetupNote: React.FC<{ what: string; file?: string; adds?: string }> = ({ what, file = "20261216000000_agency.sql", adds = "the leads and client-project tables" }) => (
  <div className="mt-8 border border-[#DEDAD3] bg-[#FBFAF7] p-5">
    <p className="text-[17px] tracking-[-0.01em] text-[#2A2926]">{what} need one more step in Supabase</p>
    <p className="type-small pt-2 text-[#6E6B64]">
      Run <code className="bg-[#ECE9E3] px-1">supabase/migrations/{file}</code> once in the Supabase SQL editor (or <code className="bg-[#ECE9E3] px-1">supabase db push</code>). It adds {adds}, open to editors only. Then reload this page.
    </p>
  </div>
);

export const Leads: React.FC<{ selected?: string }> = ({ selected }) => {
  const leads = useAgency((s) => s.leads);
  const missing = useAgency((s) => s.missing);
  const error = useAgency((s) => s.error);
  const summary = useAgencySummary();
  const [tab, setTab] = useState<"open" | LeadStatus>("open");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (leads === null) loadAgency().catch((e) => toast(errorText(e), "error"));
  }, [leads]);

  const list = useMemo(() => {
    const all = leads ?? [];
    const byTab = tab === "open" ? all.filter((l) => OPEN.includes(l.status)) : all.filter((l) => l.status === tab);
    const term = q.trim().toLowerCase();
    return term ? byTab.filter((l) => `${l.name} ${l.email} ${l.company ?? ""} ${l.message ?? ""} ${l.needs.join(" ")}`.toLowerCase().includes(term)) : byTab;
  }, [leads, tab, q]);
  const current = (leads ?? []).find((l) => l.id === selected);
  const count = (s: "open" | LeadStatus) => (leads ?? []).filter((l) => (s === "open" ? OPEN.includes(l.status) : l.status === s)).length;

  const exportCsv = () => {
    const blob = new Blob([leadsCsv(leads ?? [])], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `wingman-leads-${today()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="mx-auto w-full max-w-[1280px] px-5 pb-24 pt-8 min-[1024px]:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DEDAD3] pb-6">
        <div className="flex flex-col gap-1">
          <span className="type-micro text-[#6E6B64]">Back office</span>
          <h1 className="text-[28px] leading-tight tracking-[-0.02em] text-[#2A2926]">Leads</h1>
          <p className="type-body max-w-[64ch] text-[#6E6B64]">Briefs from the site arrive here. Reply within a working day, set the next step, and start the project when it's won.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={() => loadAgency().then(() => toast("Up to date"))} title="Check for new leads">
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
            Refresh
          </Button>
          <Button variant="ghost" onClick={exportCsv} disabled={!leads?.length}>
            <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
            Export CSV
          </Button>
          <Button variant="primary" onClick={() => setAdding(true)} disabled={missing}>
            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
            Add a lead
          </Button>
        </div>
      </div>

      {missing ? <SetupNote what="Leads" /> : null}
      {error ? <p className="type-small mt-6 text-[#9A4B3C]">{error}</p> : null}

      {!missing ? (
        <>
          <dl className="grid grid-cols-2 gap-3 pt-6 min-[900px]:grid-cols-4">
            {[
              ["New", String(summary.fresh.length)],
              ["Open pipeline", money(summary.pipeline)],
              ["Follow-ups due", String(summary.due.length)],
              ["Win rate", summary.winRate == null ? "—" : `${summary.winRate}%`],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1 border-t border-[#2A2926] pt-3">
                <dt className="type-micro text-[#6E6B64]">{k}</dt>
                <dd className={cx("text-[24px] tracking-[-0.02em] tabular-nums", k === "Follow-ups due" && v !== "0" ? "text-[#9A4B3C]" : "text-[#2A2926]")}>{v}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap items-center gap-2 pt-6">
            {(["open", ...LEAD_STATUSES.map((s) => s.id)] as ("open" | LeadStatus)[]).map((s) => (
              <Button key={s} size="sm" variant={tab === s ? "primary" : "secondary"} onClick={() => setTab(s)}>
                {s === "open" ? "Open" : label(s)} ({count(s)})
              </Button>
            ))}
            <TextInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search leads…" aria-label="Search leads" className="ml-auto max-w-[240px] py-1.5" />
          </div>

          <div className="grid grid-cols-1 gap-6 pt-5 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            <ul className={cx("flex flex-col border-t border-[#DEDAD3]", current && "max-[1099px]:hidden")}>
              {list.map((l) => {
                const due = l.next_action_on && l.next_action_on <= today() && OPEN.includes(l.status);
                return (
                  <li key={l.id}>
                    <button
                      type="button"
                      onClick={() => go(`/leads/${l.id}`)}
                      className={cx("flex w-full cursor-pointer flex-col gap-1 border-b border-[#DEDAD3] px-3 py-3 text-left transition-colors hover:bg-[#ECE9E3]", l.id === selected && "bg-[#ECE9E3]")}
                    >
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="type-small truncate text-[#2A2926]">
                          {l.status === "new" ? <span className="mr-2 inline-block h-1.5 w-1.5 -translate-y-0.5 rounded-full bg-[#52694F]" aria-label="New" /> : null}
                          {l.name}
                          {l.company ? <span className="text-[#6E6B64]"> · {l.company}</span> : null}
                        </span>
                        <span className="type-micro shrink-0 text-[#6E6B64]">{timeAgo(l.created_at)}</span>
                      </span>
                      <span className="type-small flex flex-wrap gap-x-3 text-[#6E6B64]">
                        <span>{label(l.status)}</span>
                        {l.needs.length ? <span>{l.needs.join(", ")}</span> : null}
                        {l.budget ? <span>{l.budget}</span> : null}
                        {l.next_action_on ? <span className={due ? "text-[#9A4B3C]" : ""}>Next: {l.next_action || "follow up"} · {l.next_action_on}</span> : null}
                      </span>
                    </button>
                  </li>
                );
              })}
              {leads && !list.length ? <li className="type-small py-6 text-[#6E6B64]">{q ? "No lead matches." : "Nothing here."}</li> : null}
              {!leads ? <li className="type-small py-6 text-[#6E6B64]">Loading…</li> : null}
            </ul>
            {current ? <LeadDetail key={current.id} lead={current} /> : <p className="type-small hidden pt-4 text-[#6E6B64] min-[1100px]:block">Pick a lead to see the brief and move it along.</p>}
          </div>
        </>
      ) : null}

      <AddLead open={adding} onClose={() => setAdding(false)} />
    </div>
  );
};

const LeadDetail: React.FC<{ lead: Lead }> = ({ lead }) => {
  const [draft, setDraft] = useState(lead);
  const [busy, setBusy] = useState(false);
  const [activity, setActivity] = useState<Activity[] | null>(null);
  const [note, setNote] = useState("");
  const [kind, setKind] = useState<Activity["kind"]>("note");
  const dirty = JSON.stringify(draft) !== JSON.stringify(lead);
  const refreshActivity = () => listActivity(lead.id).then(setActivity).catch(() => setActivity([]));
  useEffect(() => {
    setDraft(lead);
  }, [lead]);
  useEffect(() => {
    refreshActivity();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lead.id, lead.status]);

  const save = async (patch?: Partial<Lead>) => {
    setBusy(true);
    try {
      const p = patch ?? {
        status: draft.status,
        value: draft.value === null || (draft.value as unknown) === "" ? null : Number(draft.value),
        next_action: draft.next_action || null,
        next_action_on: draft.next_action_on || null,
        notes: draft.notes || null,
        lost_reason: draft.lost_reason || null,
      };
      await updateLead(lead.id, p);
      toast("Lead saved");
    } catch (e) {
      toast(errorText(e), "error");
    } finally {
      setBusy(false);
    }
  };

  const first = lead.name.split(" ")[0];
  const reply = `mailto:${lead.email}?subject=${encodeURIComponent(`Re: your brief${lead.company ? ` — ${lead.company}` : ""}`)}&body=${encodeURIComponent(
    `Hi ${first},\n\nThanks for the brief${lead.needs.length ? ` about ${lead.needs.join(" and ").toLowerCase()}` : ""}. A few questions before we suggest a plan:\n\n1. \n2. \n3. \n\nWould a 30-minute call this week suit you? \n\n— Wingman Studio`
  )}`;

  const addNote = async () => {
    if (!note.trim()) return;
    try {
      await logActivity(lead.id, kind, note.trim());
      setNote("");
      refreshActivity();
    } catch (e) {
      toast(errorText(e), "error");
    }
  };

  return (
    <section className="flex flex-col gap-6 border border-[#DEDAD3] bg-[#FBFAF7] p-5" aria-label={`Lead: ${lead.name}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <button type="button" onClick={() => go("/leads")} className="type-micro w-fit cursor-pointer text-[#6E6B64] hover:text-[#2A2926] min-[1100px]:hidden">
            ← All leads
          </button>
          <h2 className="text-[22px] leading-tight tracking-[-0.02em] text-[#2A2926]">{lead.name}</h2>
          <p className="type-small text-[#6E6B64]">
            {[lead.company, lead.email].filter(Boolean).join(" · ")} · {timeAgo(lead.created_at)} via {lead.source}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={reply} onClick={() => lead.status === "new" && save({ status: "contacted" })} className="type-micro inline-flex h-10 items-center gap-2 bg-[#2A2926] px-4 text-[#F5F3EF] hover:bg-[#0D0D0C]">
            <Mail className="h-3.5 w-3.5" strokeWidth={1.5} />
            Reply
          </a>
          <Button
            onClick={async () => {
              try {
                const p = await leadToProject({ ...lead, value: draft.value ? Number(draft.value) : lead.value });
                toast("Won — the client project is set up");
                go(`/clients/${p.id}`);
              } catch (e) {
                toast(errorText(e), "error");
              }
            }}
          >
            Start the project
            <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
          </Button>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-t border-[#DEDAD3] pt-4 min-[640px]:grid-cols-3">
        {[
          ["Needs", lead.needs.join(", ") || "—"],
          ["Budget", lead.budget || "—"],
          ["Timeline", lead.timeline || "—"],
          ["Arrived on", lead.page || "—"],
          ["Came from", lead.referrer || (lead.utm?.utm_source ? `${lead.utm.utm_source} / ${lead.utm.utm_medium ?? ""} ${lead.utm.utm_campaign ?? ""}` : "Direct")],
          ["Received", new Date(lead.created_at).toLocaleString()],
        ].map(([k, v]) => (
          <div key={k} className="flex min-w-0 flex-col gap-0.5">
            <dt className="type-micro text-[#6E6B64]">{k}</dt>
            <dd className="type-small break-words text-[#2A2926]">{v}</dd>
          </div>
        ))}
      </dl>
      {lead.message ? <p className="type-body whitespace-pre-line border-l-2 border-[#8E9A8B] pl-4 text-[#2A2926]">{lead.message}</p> : null}

      <div className="grid grid-cols-1 gap-4 border-t border-[#DEDAD3] pt-5 min-[640px]:grid-cols-2">
        <FieldShell label="Stage" htmlFor="lead-status">
          <Select id="lead-status" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as LeadStatus })}>
            {LEAD_STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </Select>
        </FieldShell>
        <FieldShell label="Likely value (₹)" htmlFor="lead-value">
          <TextInput id="lead-value" type="number" min={0} value={draft.value ?? ""} onChange={(e) => setDraft({ ...draft, value: e.target.value === "" ? null : Number(e.target.value) })} />
        </FieldShell>
        <FieldShell label="Next step" htmlFor="lead-next">
          <TextInput id="lead-next" value={draft.next_action ?? ""} placeholder="e.g. Send proposal" onChange={(e) => setDraft({ ...draft, next_action: e.target.value })} />
        </FieldShell>
        <FieldShell label="By" htmlFor="lead-next-on">
          <TextInput id="lead-next-on" type="date" value={draft.next_action_on ?? ""} onChange={(e) => setDraft({ ...draft, next_action_on: e.target.value })} />
        </FieldShell>
        {draft.status === "lost" ? (
          <div className="min-[640px]:col-span-2">
            <FieldShell label="Why it was lost" htmlFor="lead-lost">
              <TextInput id="lead-lost" value={draft.lost_reason ?? ""} placeholder="Price, timing, went elsewhere…" onChange={(e) => setDraft({ ...draft, lost_reason: e.target.value })} />
            </FieldShell>
          </div>
        ) : null}
        <div className="min-[640px]:col-span-2">
          <FieldShell label="Notes" htmlFor="lead-notes">
            <TextArea id="lead-notes" value={draft.notes ?? ""} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} minRows={2} />
          </FieldShell>
        </div>
        <div className="flex gap-2 min-[640px]:col-span-2">
          <Button variant="primary" onClick={() => save()} disabled={!dirty || busy}>
            {busy ? "Saving…" : "Save"}
          </Button>
          <Button variant="ghost" onClick={() => setDraft(lead)} disabled={!dirty || busy}>
            Discard
          </Button>
          <Button
            variant="ghost"
            className="ml-auto"
            onClick={async () => {
              const ok = await confirmDialog({ title: "Delete this lead?", body: `${lead.name} and its history will be deleted for good. (To keep it out of the way instead, set it to Lost or Spam.)`, confirm: "Delete", danger: true });
              if (!ok) return;
              try {
                await deleteLead(lead.id);
                go("/leads");
                toast("Lead deleted");
              } catch (e) {
                toast(errorText(e), "error");
              }
            }}
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            Delete
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-[#DEDAD3] pt-5">
        <h3 className="type-micro text-[#6E6B64]">History</h3>
        <div className="flex gap-2">
          <Select value={kind} onChange={(e) => setKind(e.target.value as Activity["kind"])} aria-label="Kind" className="max-w-[130px]">
            <option value="note">Note</option>
            <option value="email">Email</option>
            <option value="call">Call</option>
            <option value="meeting">Meeting</option>
          </Select>
          <TextInput value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addNote()} placeholder="What happened?" aria-label="Add to history" />
          <Button onClick={addNote} disabled={!note.trim()}>
            Add
          </Button>
        </div>
        <ul className="flex flex-col">
          {(activity ?? []).map((a) => (
            <li key={a.id} className="type-small flex gap-3 border-b border-[#DEDAD3] py-2">
              <span className="type-micro w-16 shrink-0 pt-0.5 text-[#6E6B64]">{a.kind === "status" ? "Stage" : a.kind}</span>
              <span className="min-w-0 flex-1 whitespace-pre-line text-[#2A2926]">{a.kind === "status" ? a.body.replace(/\b(new|contacted|call|proposal|won|lost|spam)\b/g, (m) => label(m as LeadStatus)) : a.body}</span>
              <span className="type-micro shrink-0 text-[#6E6B64]">{timeAgo(a.created_at)}</span>
            </li>
          ))}
          {activity && !activity.length ? <li className="type-small py-2 text-[#6E6B64]">Nothing yet.</li> : null}
        </ul>
      </div>
    </section>
  );
};

const AddLead: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const blank = { name: "", email: "", company: "", source: "referral", message: "", value: "" };
  const [f, setF] = useState(blank);
  const [busy, setBusy] = useState(false);
  const ok = f.name.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim());
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a lead"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!ok || busy}
            onClick={async () => {
              setBusy(true);
              try {
                const l = await addLead({ name: f.name.trim(), email: f.email.trim(), company: f.company.trim() || null, source: f.source, message: f.message.trim() || null, value: f.value ? Number(f.value) : null });
                setF(blank);
                onClose();
                go(`/leads/${l.id}`);
              } catch (e) {
                toast(errorText(e), "error");
              } finally {
                setBusy(false);
              }
            }}
          >
            Add
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <FieldShell label="Name" htmlFor="nl-name">
          <TextInput id="nl-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoFocus />
        </FieldShell>
        <FieldShell label="Email" htmlFor="nl-email">
          <TextInput id="nl-email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </FieldShell>
        <FieldShell label="Company" htmlFor="nl-company">
          <TextInput id="nl-company" value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} />
        </FieldShell>
        <div className="grid grid-cols-2 gap-3">
          <FieldShell label="Where from" htmlFor="nl-source">
            <Select id="nl-source" value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })}>
              <option value="referral">Referral</option>
              <option value="call">Phone or WhatsApp</option>
              <option value="social">Social media</option>
              <option value="event">Event</option>
              <option value="outreach">Our outreach</option>
              <option value="manual">Other</option>
            </Select>
          </FieldShell>
          <FieldShell label="Likely value (₹)" htmlFor="nl-value">
            <TextInput id="nl-value" type="number" min={0} value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} />
          </FieldShell>
        </div>
        <FieldShell label="What they need" htmlFor="nl-msg">
          <TextArea id="nl-msg" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} minRows={3} />
        </FieldShell>
      </div>
    </Modal>
  );
};
