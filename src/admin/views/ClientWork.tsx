import { Check, Plus, Trash2, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import {
  STAGES,
  useAgencySummary,
  createClientProject,
  defaultDeliverables,
  defaultMilestones,
  deleteClientProject,
  loadAgency,
  money,
  updateClientProject,
  useAgency,
  type ClientProject,
  type Stage,
} from "../agency";
import { createInvoice, loadInvoices, useInvoices, useProjectInvoices } from "../invoices";
import { Button, FieldShell, IconButton, Modal, Select, TextArea, TextInput, confirmDialog, cx, errorText, timeAgo, toast } from "../ui";
import { InvoiceRow } from "./Invoices";
import { SetupNote } from "./Leads";
import { go } from "./router";

/* The work itself: every client project on a board by stage, each with its
   deliverables (ticked off as they're delivered), its payment milestones
   (invoiced → paid) and its links. Mirrors the project agreement:
   40 / 30 / 30, five deliverables, the same stages as the workflow. */

const today = () => new Date().toISOString().slice(0, 10);
const BOARD: Stage[] = ["agreement", "kickoff", "design", "build", "launch", "care"];
const stageLabel = (s: Stage) => STAGES.find((x) => x.id === s)?.label ?? s;

export const ClientWork: React.FC<{ selected?: string }> = ({ selected }) => {
  const projects = useAgency((s) => s.projects);
  const missing = useAgency((s) => s.missing);
  const summary = useAgencySummary();
  const [adding, setAdding] = useState(false);
  useEffect(() => {
    if (projects === null) loadAgency().catch((e) => toast(errorText(e), "error"));
  }, [projects]);
  const current = (projects ?? []).find((p) => p.id === selected);
  if (current) return <ProjectDetail key={current.id} p={current} />;

  const others = (projects ?? []).filter((p) => p.stage === "done" || p.stage === "paused");
  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 pb-24 pt-8 min-[1024px]:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DEDAD3] pb-6">
        <div className="flex flex-col gap-1">
          <span className="type-micro text-[#6E6B64]">Back office</span>
          <h1 className="text-[28px] leading-tight tracking-[-0.02em] text-[#2A2926]">Client work</h1>
          <p className="type-body max-w-[64ch] text-[#6E6B64]">Every live project by stage: what's due, what's delivered, and what to invoice next.</p>
        </div>
        <Button variant="primary" onClick={() => setAdding(true)} disabled={missing}>
          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
          New project
        </Button>
      </div>
      {missing ? <SetupNote what="Client projects" /> : null}
      {!missing ? (
        <>
          <dl className="grid grid-cols-2 gap-3 pt-6 min-[900px]:grid-cols-4">
            {[
              ["Active projects", String(summary.active.length)],
              ["Next to invoice", String(summary.toInvoice.length)],
              ["Invoiced, unpaid", money(summary.unpaidTotal)],
              ["Deliverables due this week", String((projects ?? []).flatMap((p) => p.deliverables.filter((d) => !d.done && d.due && d.due <= new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10))).length)],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1 border-t border-[#2A2926] pt-3">
                <dt className="type-micro text-[#6E6B64]">{k}</dt>
                <dd className="text-[24px] tracking-[-0.02em] tabular-nums text-[#2A2926]">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="grid grid-cols-1 gap-3 pt-8 min-[700px]:grid-cols-3 min-[1300px]:grid-cols-6">
            {BOARD.map((s) => {
              const col = (projects ?? []).filter((p) => p.stage === s);
              return (
                <section key={s} className="flex min-w-0 flex-col gap-2" aria-label={stageLabel(s)}>
                  <h2 className="type-micro flex justify-between border-b border-[#2A2926] pb-2 text-[#2A2926]">
                    {stageLabel(s)}
                    <span className="text-[#6E6B64]">{col.length}</span>
                  </h2>
                  {col.map((p) => (
                    <Card key={p.id} p={p} />
                  ))}
                  {!col.length ? <p className="type-small py-2 text-[#A9A59D]">—</p> : null}
                </section>
              );
            })}
          </div>
          {others.length ? (
            <section className="pt-10">
              <h2 className="type-micro border-b border-[#DEDAD3] pb-2 text-[#6E6B64]">Done & paused</h2>
              <ul>
                {others.map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => go(`/clients/${p.id}`)} className="type-small flex w-full cursor-pointer justify-between border-b border-[#DEDAD3] py-2.5 text-left hover:bg-[#ECE9E3]">
                      <span className="text-[#2A2926]">
                        {p.name} <span className="text-[#6E6B64]">· {p.client}</span>
                      </span>
                      <span className="type-micro text-[#6E6B64]">
                        {stageLabel(p.stage)} · {timeAgo(p.updated_at)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : null}
      <NewProject open={adding} onClose={() => setAdding(false)} />
    </div>
  );
};

const Card: React.FC<{ p: ClientProject }> = ({ p }) => {
  const done = p.deliverables.filter((d) => d.done).length;
  const late = p.due_on && p.due_on < today();
  const next = p.milestones.find((m) => !m.paid_on);
  return (
    <button type="button" onClick={() => go(`/clients/${p.id}`)} className="flex cursor-pointer flex-col gap-2 border border-[#DEDAD3] bg-[#FBFAF7] p-3 text-left transition-colors hover:border-[#2A2926] hover:bg-white">
      <span className="type-small text-[#2A2926]">{p.name}</span>
      <span className="type-micro text-[#6E6B64]">{p.client || "—"}</span>
      {p.deliverables.length ? (
        <span className="flex items-center gap-2">
          <span className="relative h-[2px] flex-1 bg-[#DEDAD3]">
            <span className="absolute inset-y-0 left-0 bg-[#8E9A8B]" style={{ width: `${(done / p.deliverables.length) * 100}%` }} />
          </span>
          <span className="type-micro tabular-nums text-[#6E6B64]">
            {done}/{p.deliverables.length}
          </span>
        </span>
      ) : null}
      <span className="type-micro flex flex-wrap gap-x-2 text-[#6E6B64]">
        {p.due_on ? <span className={late ? "text-[#9A4B3C]" : ""}>Due {p.due_on}</span> : null}
        {next ? <span>{next.invoiced_on ? `Awaiting ${money(next.amount, p.currency)}` : `Next: ${next.label.split(" —")[0]}`}</span> : null}
      </span>
    </button>
  );
};

const NewProject: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const [f, setF] = useState({ name: "", client: "", fee: "" });
  const [busy, setBusy] = useState(false);
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New client project"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!f.name.trim() || busy}
            onClick={async () => {
              setBusy(true);
              try {
                const p = await createClientProject({ name: f.name.trim(), client: f.client.trim(), fee: f.fee ? Number(f.fee) : null });
                onClose();
                setF({ name: "", client: "", fee: "" });
                go(`/clients/${p.id}`);
              } catch (e) {
                toast(errorText(e), "error");
              } finally {
                setBusy(false);
              }
            }}
          >
            Create
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <FieldShell label="Project name" htmlFor="np-name">
          <TextInput id="np-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Orbit Coffee — website" autoFocus />
        </FieldShell>
        <FieldShell label="Client" htmlFor="np-client">
          <TextInput id="np-client" value={f.client} onChange={(e) => setF({ ...f, client: e.target.value })} />
        </FieldShell>
        <FieldShell label="Project fee, excluding GST (₹)" help="Splits into the agreement's 40 / 30 / 30 payment milestones." htmlFor="np-fee">
          <TextInput id="np-fee" type="number" min={0} value={f.fee} onChange={(e) => setF({ ...f, fee: e.target.value })} />
        </FieldShell>
        <p className="type-small text-[#6E6B64]">It starts with the five deliverables from the agreement; rename or remove them as needed.</p>
      </div>
    </Modal>
  );
};

const ProjectDetail: React.FC<{ p: ClientProject }> = ({ p }) => {
  const [d, setD] = useState(p);
  const [busy, setBusy] = useState(false);
  // Only when it really changed: the regular refresh must not undo typing.
  const stored = JSON.stringify(p);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setD(p), [stored]);
  const dirty = JSON.stringify(d) !== stored;
  const set = <K extends keyof ClientProject>(k: K, v: ClientProject[K]) => setD({ ...d, [k]: v });
  const save = async () => {
    setBusy(true);
    try {
      const { id, created_at, updated_at, ...rest } = d;
      void id;
      void created_at;
      void updated_at;
      await updateClientProject(p.id, { ...rest, fee: rest.fee === null || (rest.fee as unknown) === "" ? null : Number(rest.fee) });
      toast("Project saved");
      return true;
    } catch (e) {
      toast(errorText(e), "error");
      return false;
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty && !busy) save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  /* Invoices for this project, and new ones from its payments. */
  const invoices = useProjectInvoices(p.id);
  const loaded = useInvoices((s) => s.invoices !== null);
  const noInvoices = useInvoices((s) => s.missing);
  useEffect(() => {
    if (!loaded) loadInvoices().catch(() => undefined);
  }, [loaded]);
  const bill = async (milestone?: number) => {
    if (dirty && !(await save())) return;
    setBusy(true);
    try {
      const inv = await createInvoice(d, milestone);
      go(`/invoices/${inv.id}`);
    } catch (e) {
      toast(errorText(e), "error");
      setBusy(false);
    }
  };
  const paid = d.milestones.filter((m) => m.paid_on).reduce((n, m) => n + (Number(m.amount) || 0), 0);
  const total = d.milestones.reduce((n, m) => n + (Number(m.amount) || 0), 0);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#DEDAD3] bg-[#F5F3EF]/95 px-5 py-3 backdrop-blur min-[1024px]:px-8">
        <div className="flex min-w-0 flex-col">
          <button type="button" onClick={() => go("/clients")} className="type-micro w-fit cursor-pointer text-[#6E6B64] hover:text-[#2A2926]">
            ← Client work · {stageLabel(p.stage)}
          </button>
          <h1 className="truncate text-[22px] leading-tight tracking-[-0.02em] text-[#2A2926]">{d.name || "Untitled"}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setD(p)} disabled={!dirty || busy}>
            Discard
          </Button>
          <Button variant="primary" onClick={save} disabled={!dirty || busy} title="Save (Ctrl/⌘ + S)">
            {busy ? "Saving…" : dirty ? "Save" : "Saved"}
          </Button>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-[980px] flex-col gap-10 px-5 pb-24 pt-6 min-[1024px]:px-8">
        <section className="grid grid-cols-1 gap-4 min-[700px]:grid-cols-2">
          <FieldShell label="Project name" htmlFor="cp-name">
            <TextInput id="cp-name" value={d.name} onChange={(e) => set("name", e.target.value)} />
          </FieldShell>
          <FieldShell label="Client" htmlFor="cp-client">
            <TextInput id="cp-client" value={d.client} onChange={(e) => set("client", e.target.value)} />
          </FieldShell>
          <FieldShell label="Contact" htmlFor="cp-contact">
            <TextInput id="cp-contact" value={d.contact_name ?? ""} onChange={(e) => set("contact_name", e.target.value)} />
          </FieldShell>
          <FieldShell label="Contact email" htmlFor="cp-email" aside={d.contact_email ? <a className="type-micro text-[#52694F] underline underline-offset-4" href={`mailto:${d.contact_email}`}>Write</a> : undefined}>
            <TextInput id="cp-email" type="email" value={d.contact_email ?? ""} onChange={(e) => set("contact_email", e.target.value)} />
          </FieldShell>
          <FieldShell label="Stage" htmlFor="cp-stage">
            <Select id="cp-stage" value={d.stage} onChange={(e) => set("stage", e.target.value as Stage)}>
              {STAGES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </Select>
          </FieldShell>
          <div className="grid grid-cols-2 gap-3">
            <FieldShell label="Starts" htmlFor="cp-start">
              <TextInput id="cp-start" type="date" value={d.starts_on ?? ""} onChange={(e) => set("starts_on", e.target.value || null)} />
            </FieldShell>
            <FieldShell label="Launch" htmlFor="cp-due">
              <TextInput id="cp-due" type="date" value={d.due_on ?? ""} onChange={(e) => set("due_on", e.target.value || null)} />
            </FieldShell>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between border-b border-[#2A2926] pb-2">
            <h2 className="text-[18px] tracking-[-0.01em] text-[#2A2926]">Deliverables</h2>
            <span className="type-micro text-[#6E6B64]">
              {d.deliverables.filter((x) => x.done).length} of {d.deliverables.length} delivered
            </span>
          </div>
          {d.deliverables.map((x, i) => (
            <div key={i} className="flex items-center gap-2">
              <button
                type="button"
                role="checkbox"
                aria-checked={x.done}
                aria-label={`Delivered: ${x.title}`}
                onClick={() => set("deliverables", d.deliverables.map((y, j) => (j === i ? { ...y, done: !y.done } : y)))}
                className={cx("flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center border", x.done ? "border-[#52694F] bg-[#52694F] text-[#F5F3EF]" : "border-[#2A2926]")}
              >
                {x.done ? <Check className="h-3 w-3" strokeWidth={2} /> : null}
              </button>
              <TextInput value={x.title} onChange={(e) => set("deliverables", d.deliverables.map((y, j) => (j === i ? { ...y, title: e.target.value } : y)))} className={cx(x.done && "text-[#6E6B64] line-through")} aria-label="Deliverable" />
              <TextInput type="date" value={x.due} onChange={(e) => set("deliverables", d.deliverables.map((y, j) => (j === i ? { ...y, due: e.target.value } : y)))} className="max-w-[160px]" aria-label="Due" />
              <IconButton label="Remove" onClick={() => set("deliverables", d.deliverables.filter((_, j) => j !== i))}>
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </IconButton>
            </div>
          ))}
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => set("deliverables", [...d.deliverables, { title: "", due: "", done: false }])}>
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              Add deliverable
            </Button>
            {!d.deliverables.length ? (
              <Button size="sm" variant="ghost" onClick={() => set("deliverables", defaultDeliverables())}>
                Use the agreement's five
              </Button>
            ) : null}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#2A2926] pb-2">
            <h2 className="text-[18px] tracking-[-0.01em] text-[#2A2926]">Payments</h2>
            <span className="type-micro text-[#6E6B64]">
              {money(paid, d.currency)} paid of {money(total, d.currency)}
            </span>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <FieldShell label="Project fee, excluding GST" htmlFor="cp-fee">
              <TextInput id="cp-fee" type="number" min={0} value={d.fee ?? ""} onChange={(e) => set("fee", e.target.value === "" ? null : Number(e.target.value))} className="max-w-[200px]" />
            </FieldShell>
            <Select value={d.currency} onChange={(e) => set("currency", e.target.value)} aria-label="Currency" className="max-w-[100px]">
              {["INR", "USD", "EUR", "GBP", "AED"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
            <Button
              size="sm"
              onClick={async () => {
                if (d.milestones.length && !(await confirmDialog({ title: "Replace the milestones?", body: "Sets 40 / 30 / 30 from the fee, replacing the current rows.", confirm: "Replace" }))) return;
                set("milestones", defaultMilestones(Number(d.fee) || 0));
              }}
              disabled={!d.fee}
            >
              Split 40 / 30 / 30
            </Button>
          </div>
          <div className="flex flex-col">
            <div className="type-micro hidden grid-cols-[1fr_60px_120px_128px_140px_140px_32px] gap-2 border-b border-[#DEDAD3] pb-2 text-[#6E6B64] min-[800px]:grid">
              <span>Milestone</span>
              <span>Share</span>
              <span>Amount</span>
              <span>Invoice</span>
              <span>Invoiced</span>
              <span>Paid</span>
              <span />
            </div>
            {d.milestones.map((m, i) => {
              const made = m.invoice_id ? invoices.find((x) => x.id === m.invoice_id) : undefined;
              const up = (patch: Partial<typeof m>) => set("milestones", d.milestones.map((y, j) => (j === i ? { ...y, ...patch } : y)));
              return (
                <div key={i} className="grid grid-cols-2 items-center gap-2 border-b border-[#DEDAD3] py-2 min-[800px]:grid-cols-[1fr_60px_120px_128px_140px_140px_32px]">
                  <TextInput value={m.label} onChange={(e) => up({ label: e.target.value })} aria-label="Milestone" className="col-span-2 min-[800px]:col-span-1" />
                  <TextInput type="number" value={m.share} onChange={(e) => up({ share: Number(e.target.value), amount: d.fee ? Math.round((Number(d.fee) * Number(e.target.value)) / 100) : m.amount })} aria-label="Share %" />
                  <TextInput type="number" value={m.amount} onChange={(e) => up({ amount: Number(e.target.value) })} aria-label="Amount" />
                  {made ? (
                    <Button size="sm" variant="ghost" className="justify-start !px-2 !text-[#52694F] underline underline-offset-4" onClick={() => go(`/invoices/${made.id}`)}>
                      {made.number}
                    </Button>
                  ) : (
                    <Button size="sm" variant={m.invoiced_on || m.paid_on ? "ghost" : "primary"} disabled={busy || noInvoices || !m.amount} onClick={() => bill(i)}>
                      Make invoice
                    </Button>
                  )}
                  {m.invoiced_on ? (
                    <TextInput type="date" value={m.invoiced_on} onChange={(e) => up({ invoiced_on: e.target.value })} aria-label="Invoiced on" />
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => up({ invoiced_on: today() })}>
                      Invoiced today
                    </Button>
                  )}
                  {m.paid_on ? (
                    <TextInput type="date" value={m.paid_on} onChange={(e) => up({ paid_on: e.target.value })} aria-label="Paid on" className="border-[#52694F]" />
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => up({ paid_on: today(), invoiced_on: m.invoiced_on || today() })}>
                      Paid today
                    </Button>
                  )}
                  <IconButton label="Remove" onClick={() => set("milestones", d.milestones.filter((_, j) => j !== i))}>
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </IconButton>
                </div>
              );
            })}
            <Button size="sm" variant="ghost" className="mt-2 w-fit" onClick={() => set("milestones", [...d.milestones, { label: "", share: 0, amount: 0, invoiced_on: "", paid_on: "" }])}>
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              Add milestone
            </Button>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#2A2926] pb-2">
            <h2 className="text-[18px] tracking-[-0.01em] text-[#2A2926]">Invoices</h2>
            <button type="button" disabled={busy || noInvoices} onClick={() => bill()} className="type-micro cursor-pointer text-[#52694F] underline underline-offset-4 disabled:opacity-40">
              Invoice something else
            </button>
          </div>
          {invoices.length ? (
            <ul className="-mt-3">
              {invoices.map((x) => (
                <li key={x.id}>
                  <InvoiceRow x={x} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="type-small text-[#6E6B64]">{noInvoices ? "Invoices need one more step in Supabase — see Invoices in the menu." : "None yet. “Make invoice” beside a payment fills one in for you."}</p>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="border-b border-[#2A2926] pb-2 text-[18px] tracking-[-0.01em] text-[#2A2926]">Links</h2>
          {d.links.map((l, i) => (
            <div key={i} className="flex items-center gap-2">
              <TextInput value={l.label} placeholder="Figma, Drive, repo, staging…" onChange={(e) => set("links", d.links.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)))} className="max-w-[200px]" aria-label="Label" />
              <TextInput value={l.url} placeholder="https://" onChange={(e) => set("links", d.links.map((y, j) => (j === i ? { ...y, url: e.target.value } : y)))} aria-label="Address" />
              {/^https:\/\//.test(l.url) ? (
                <a href={l.url} target="_blank" rel="noreferrer" className="type-micro shrink-0 px-2 text-[#52694F] underline underline-offset-4">
                  Open
                </a>
              ) : null}
              <IconButton label="Remove" onClick={() => set("links", d.links.filter((_, j) => j !== i))}>
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </IconButton>
            </div>
          ))}
          <Button size="sm" variant="ghost" className="w-fit" onClick={() => set("links", [...d.links, { label: "", url: "" }])}>
            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
            Add link
          </Button>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="border-b border-[#2A2926] pb-2 text-[18px] tracking-[-0.01em] text-[#2A2926]">Notes</h2>
          <TextArea value={d.notes ?? ""} onChange={(e) => set("notes", e.target.value)} minRows={4} aria-label="Notes" />
          {p.lead_id ? (
            <button type="button" onClick={() => go(`/leads/${p.lead_id}`)} className="type-small w-fit cursor-pointer text-[#52694F] underline underline-offset-4">
              Open the lead it came from
            </button>
          ) : null}
        </section>

        <div className="border-t border-[#DEDAD3] pt-6">
          <Button
            variant="danger"
            onClick={async () => {
              const ok = await confirmDialog({ title: "Delete this project?", body: `“${p.name}” will be deleted for good. To keep it, set the stage to Done or Paused.`, confirm: "Delete", danger: true });
              if (!ok) return;
              try {
                await deleteClientProject(p.id);
                go("/clients");
                toast("Project deleted");
              } catch (e) {
                toast(errorText(e), "error");
              }
            }}
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            Delete this project
          </Button>
        </div>
      </div>
    </div>
  );
};
