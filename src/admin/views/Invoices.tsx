import { Plus } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { loadAgency, money as whole, useAgency } from "../agency";
import { amount, isOverdue, longDate, type Invoice } from "../invoice/model";
import { createInvoice, loadInvoices, useInvoiceSummary, useInvoices } from "../invoices";
import { Button, FieldShell, Modal, Select, TextInput, cx, errorText, toast } from "../ui";
import { BillingDetails } from "./BillingDetails";
import { InvoiceEditor } from "./InvoiceEditor";
import { StatusTag } from "./invoiceParts";
import { SetupNote } from "./Leads";
import { go } from "./router";

/* Every invoice the studio has raised: what's owed, what's late, what's still
   a draft. Opening one shows the form beside the finished page. */

type Tab = "all" | "draft" | "sent" | "late" | "paid" | "void";
const TABS: { id: Tab; label: string; has: (x: Invoice) => boolean }[] = [
  { id: "all", label: "All", has: () => true },
  { id: "draft", label: "Drafts", has: (x) => x.status === "draft" },
  { id: "sent", label: "Sent", has: (x) => x.status === "sent" },
  { id: "late", label: "Overdue", has: isOverdue },
  { id: "paid", label: "Paid", has: (x) => x.status === "paid" },
  { id: "void", label: "Cancelled", has: (x) => x.status === "void" },
];
const sums = (list: [string, number][]) => (list.length ? list.map(([c, n]) => whole(n, c)).join(" + ") : whole(0));

export const Invoices: React.FC<{ selected?: string }> = ({ selected }) => {
  const invoices = useInvoices((s) => s.invoices);
  const missing = useInvoices((s) => s.missing);
  const error = useInvoices((s) => s.error);
  const profileSaved = useInvoices((s) => s.profileSaved);
  const summary = useInvoiceSummary();
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  useEffect(() => {
    if (invoices === null) loadInvoices().catch((e) => toast(errorText(e), "error"));
  }, [invoices]);
  const list = useMemo(() => {
    const has = TABS.find((t) => t.id === tab)!.has;
    const s = q.trim().toLowerCase();
    return (invoices ?? []).filter((x) => has(x) && (!s || `${x.number} ${x.client} ${x.data.project}`.toLowerCase().includes(s)));
  }, [invoices, tab, q]);

  if (invoices !== null && !missing && selected === "details") return <BillingDetails />;
  const current = selected ? (invoices ?? []).find((x) => x.id === selected) : undefined;
  if (current) return <InvoiceEditor key={current.id} invoice={current} />;

  return (
    <div className="mx-auto w-full max-w-[1200px] px-5 pb-24 pt-8 min-[1024px]:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DEDAD3] pb-6">
        <div className="flex flex-col gap-1">
          <span className="type-micro text-[#6E6B64]">Back office</span>
          <h1 className="text-[28px] leading-tight tracking-[-0.02em] text-[#2A2926]">Invoices</h1>
          <p className="type-body max-w-[64ch] text-[#6E6B64]">Fill in the details, watch the page take shape, and download it as a PDF or a Word file.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => go("/invoices/details")} disabled={missing}>
            Billing details
          </Button>
          <Button variant="primary" onClick={() => setAdding(true)} disabled={missing || invoices === null}>
            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
            New invoice
          </Button>
        </div>
      </div>
      {missing ? <SetupNote what="Invoices" file="20261227000000_invoices.sql" adds="the invoices and billing-details tables" /> : null}
      {error ? <p className="type-small mt-6 text-[#9A4B3C]">{error}</p> : null}
      {invoices !== null && !missing ? (
        <>
          {!profileSaved ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border border-[#2A2926] bg-[#ECE9E3] px-4 py-3">
              <p className="type-small text-[#2A2926]">Start with your billing details — address, GSTIN and bank account. You type them once and they go on every invoice.</p>
              <Button size="sm" variant="primary" onClick={() => go("/invoices/details")}>
                Add them
              </Button>
            </div>
          ) : null}
          <dl className="grid grid-cols-2 gap-3 pt-6 min-[900px]:grid-cols-4">
            {[
              ["Waiting to be paid", sums(summary.owed), false],
              ["Overdue", sums(summary.overdue), summary.late > 0],
              ["Paid this financial year", sums(summary.received), false],
              ["Drafts", String(summary.drafts), false],
            ].map(([k, v, late]) => (
              <div key={String(k)} className="flex flex-col gap-1 border-t border-[#2A2926] pt-3">
                <dt className="type-micro text-[#6E6B64]">{k}</dt>
                <dd className={cx("text-[24px] leading-tight tracking-[-0.02em] tabular-nums", late ? "text-[#9A4B3C]" : "text-[#2A2926]")}>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center gap-2 pt-8">
            {TABS.map((t) => (
              <Button key={t.id} size="sm" variant={tab === t.id ? "primary" : "secondary"} aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
                {t.label} ({(invoices ?? []).filter(t.has).length})
              </Button>
            ))}
            <TextInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Number, client or project" aria-label="Find an invoice" className="ml-auto !py-1.5 max-[700px]:ml-0 min-[700px]:max-w-[240px]" />
          </div>
          {list.length ? (
            <div className="pt-4">
              <div className="type-micro hidden grid-cols-[130px_minmax(0,1fr)_120px_120px_140px_90px] gap-4 border-b border-[#2A2926] pb-2 text-[#6E6B64] min-[860px]:grid">
                <span>Number</span>
                <span>Client</span>
                <span>Issued</span>
                <span>Due</span>
                <span className="text-right">Total</span>
                <span>Status</span>
              </div>
              <ul>
                {list.map((x) => (
                  <li key={x.id}>
                    <InvoiceRow x={x} />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="type-body border-t border-[#DEDAD3] mt-4 pt-6 text-[#6E6B64]">{invoices.length ? "None here." : "No invoices yet. Make the first one from a client project's payments, or with New invoice."}</p>
          )}
        </>
      ) : null}
      {invoices === null && !error ? <p className="type-small pt-6 text-[#6E6B64]">Loading…</p> : null}
      <NewInvoice open={adding} onClose={() => setAdding(false)} />
    </div>
  );
};

const short = (s: string | null) => (s ? longDate(s).replace(/ (\w{3})\w* /, " $1 ") : "—");

export const InvoiceRow: React.FC<{ x: Invoice }> = ({ x }) => (
  <button
    type="button"
    onClick={() => go(`/invoices/${x.id}`)}
    className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1 border-b border-[#DEDAD3] py-3 text-left transition-colors hover:bg-[#ECE9E3] min-[860px]:grid-cols-[130px_minmax(0,1fr)_120px_120px_140px_90px]"
  >
    <span className="type-small tabular-nums text-[#2A2926]">{x.number}</span>
    <span className="type-small order-3 truncate text-[#2A2926] min-[860px]:order-none">
      {x.client || "No client yet"} {x.data.project ? <span className="text-[#6E6B64]">· {x.data.project}</span> : null}
    </span>
    <span className="type-small hidden tabular-nums text-[#6E6B64] min-[860px]:block">{short(x.issued_on)}</span>
    <span className={cx("type-small hidden tabular-nums min-[860px]:block", isOverdue(x) ? "text-[#9A4B3C]" : "text-[#6E6B64]")}>{short(x.due_on)}</span>
    <span className={cx("type-small text-right tabular-nums text-[#2A2926]", x.status === "void" && "line-through")}>{amount(x.total, x.currency)}</span>
    <span className="order-4 min-[860px]:order-none">
      <StatusTag invoice={x} />
    </span>
  </button>
);

const NewInvoice: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const projects = useAgency((s) => s.projects);
  const [project, setProject] = useState("");
  const [part, setPart] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open && projects === null) loadAgency().catch(() => undefined);
  }, [open, projects]);
  useEffect(() => {
    if (open) {
      setProject("");
      setPart("");
    }
  }, [open]);
  const p = (projects ?? []).find((x) => x.id === project);
  const open_ = (p?.milestones ?? []).map((m, i) => ({ m, i })).filter(({ m }) => !m.invoice_id && !m.invoiced_on && !m.paid_on);
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New invoice"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const inv = await createInvoice(p, part === "" ? undefined : Number(part));
                onClose();
                go(`/invoices/${inv.id}`);
              } catch (e) {
                toast(errorText(e), "error");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Starting…" : "Start"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <FieldShell label="Client project" help="Fills in the client and project for you." htmlFor="ni-project">
          <Select
            id="ni-project"
            value={project}
            onChange={(e) => {
              const next = (projects ?? []).find((x) => x.id === e.target.value);
              const first = next?.milestones.findIndex((m) => !m.invoice_id && !m.invoiced_on && !m.paid_on) ?? -1;
              setProject(e.target.value);
              setPart(first >= 0 ? String(first) : "");
            }}
          >
            <option value="">None — a blank invoice</option>
            {(projects ?? []).map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
                {x.client && !x.name.includes(x.client) ? ` · ${x.client}` : ""}
              </option>
            ))}
          </Select>
        </FieldShell>
        {p ? (
          <FieldShell label="Payment to invoice" htmlFor="ni-part">
            <Select id="ni-part" value={part} onChange={(e) => setPart(e.target.value)}>
              {open_.map(({ m, i }) => (
                <option key={i} value={i}>
                  {m.label || "Payment"} · {whole(m.amount, p.currency)}
                </option>
              ))}
              <option value="">Something else</option>
            </Select>
          </FieldShell>
        ) : null}
      </div>
    </Modal>
  );
};
