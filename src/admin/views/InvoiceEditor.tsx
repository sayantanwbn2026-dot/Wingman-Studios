import { ArrowUp, Check, Copy, Download, FileText, Plus, Trash2, X } from "lucide-react";
import React, { Suspense, lazy, useCallback, useDeferredValue, useEffect, useRef, useState } from "react";
import { useAgency } from "../agency";
import {
  CURRENCIES,
  STATES,
  TAX_MODES,
  addDays,
  amount,
  daysBetween,
  fileName,
  gstinProblem,
  longDate,
  missingFrom,
  newItem,
  senderOf,
  suggestTax,
  todayIso,
  totalsOf,
  type Invoice,
  type InvoiceData,
  type InvoiceItem,
  type TaxMode,
} from "../invoice/model";
import { deleteInvoice, duplicateInvoice, setInvoiceStatus, updateInvoice, useInvoices } from "../invoices";
import { Button, FieldShell, IconButton, Modal, Select, TextArea, TextInput, Toggle, confirmDialog, cx, errorText, toast } from "../ui";
import { NumberInput, Section, StatusTag, loadError } from "./invoiceParts";
import { go } from "./router";

/* One invoice: the form on the left, the finished page on the right, changing
   as you type. Drafts save themselves; exporting always saves first. */

const Sheets = lazy(() => import("../invoice/Sheets").then((m) => ({ default: m.Sheets })));

class PreviewGuard extends React.Component<{ children: React.ReactNode }, { failed: string }> {
  state = { failed: "" };
  static getDerivedStateFromError(e: unknown) {
    return { failed: loadError(e) };
  }
  render() {
    return this.state.failed ? <p className="type-small p-6 text-[#9A4B3C]">{this.state.failed}</p> : this.props.children;
  }
}

export const InvoiceEditor: React.FC<{ invoice: Invoice }> = ({ invoice }) => {
  const profile = useInvoices((s) => s.profile);
  const projects = useAgency((s) => s.projects);
  const [d, setD] = useState(invoice);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState<"" | "pdf" | "docx" | "status">("");
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [paying, setPaying] = useState<string | null>(null);
  const shown = useDeferredValue(d);

  /* Saving ---------------------------------------------------------------- */
  const latest = useRef(d);
  latest.current = d;
  const saved = useRef(JSON.stringify(invoice));
  const running = useRef<Promise<void> | null>(null);
  const alive = useRef(true);
  const dirty = JSON.stringify(d) !== saved.current;

  const flush = useCallback(async (): Promise<void> => {
    if (running.current) await running.current.catch(() => undefined);
    const now = latest.current;
    const json = JSON.stringify(now);
    if (json === saved.current) return;
    if (!now.number.trim()) throw new Error("The invoice needs a number before it can be saved.");
    if (alive.current) setSaving(true);
    const job = updateInvoice(now).then(() => {
      saved.current = json;
    });
    running.current = job;
    try {
      await job;
      if (alive.current) setFailed("");
    } catch (e) {
      if (alive.current) setFailed(errorText(e));
      throw e;
    } finally {
      running.current = null;
      if (alive.current) setSaving(false);
    }
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const t = window.setTimeout(() => flush().catch(() => undefined), 1200);
    return () => window.clearTimeout(t);
  }, [d, dirty, flush]);
  // Leaving the screen saves what's left; closing the tab asks first.
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      flush().catch((e) => toast(`The invoice wasn't saved: ${errorText(e)}`, "error"));
    };
  }, [flush]);
  useEffect(() => {
    const onBefore = (e: BeforeUnloadEvent) => {
      if (JSON.stringify(latest.current) !== saved.current) e.preventDefault();
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        flush()
          .then(() => toast("Invoice saved"))
          .catch((x) => toast(errorText(x), "error"));
      }
    };
    window.addEventListener("beforeunload", onBefore);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("beforeunload", onBefore);
      window.removeEventListener("keydown", onKey);
    };
  }, [flush]);

  /* Changing ---------------------------------------------------------------- */
  const data = d.data;
  const from = senderOf(d, profile);
  const sum = totalsOf(data, d.currency, from);
  const money = (n: number) => amount(n, d.currency);
  const locked = d.status !== "draft";
  const set = (patch: Partial<Invoice>) => setD((x) => ({ ...x, ...patch }));
  const setData = (patch: Partial<InvoiceData>) => setD((x) => ({ ...x, data: { ...x.data, ...patch } }));
  const setTo = (patch: Partial<InvoiceData["to"]>) =>
    setD((x) => {
      const to = { ...x.data.to, ...patch };
      // Follow the client's place until someone picks the tax by hand.
      const followed = x.data.tax === suggestTax(from, x.data.to);
      return { ...x, data: { ...x.data, to, tax: followed ? suggestTax(from, to) : x.data.tax } };
    });
  const setItem = (i: number, patch: Partial<InvoiceItem>) => setData({ items: data.items.map((y, j) => (j === i ? { ...y, ...patch } : y)) });
  const suggested = suggestTax(from, data.to);
  const india = !data.to.country.trim() || /^india$/i.test(data.to.country.trim());
  const gst = gstinProblem(data.to.gstin);
  const missing = missingFrom(d, from);
  const days = d.due_on ? daysBetween(d.issued_on, d.due_on) : null;

  const adopt = (next: Invoice) => {
    saved.current = JSON.stringify(next);
    setD(next);
  };
  const act = async (fn: () => Promise<void>) => {
    setBusy("status");
    try {
      await flush();
      await fn();
    } catch (e) {
      toast(errorText(e), "error");
    } finally {
      if (alive.current) setBusy("");
    }
  };
  const move = (status: Invoice["status"], words: string, paidOn?: string) =>
    act(async () => {
      adopt(await setInvoiceStatus(latest.current, status, projects, paidOn));
      toast(words);
    });

  const save = async (kind: "pdf" | "docx") => {
    setBusy(kind);
    try {
      await flush();
      const now = latest.current;
      const blob = kind === "pdf" ? await (await import("../invoice/pdf")).invoicePdf(now, profile) : await (await import("../invoice/docx")).invoiceDocx(now, profile);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${fileName(now)}.${kind}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
      toast(kind === "pdf" ? "PDF downloaded" : "Word file downloaded");
    } catch (e) {
      toast(loadError(e), "error");
    } finally {
      if (alive.current) setBusy("");
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="z-20 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-[#DEDAD3] bg-[#F5F3EF] px-5 py-3 min-[1024px]:px-8">
        <div className="flex min-w-0 flex-col">
          <button type="button" onClick={() => go("/invoices")} className="type-micro w-fit cursor-pointer text-[#6E6B64] hover:text-[#2A2926]">
            ← Invoices
          </button>
          <div className="flex items-baseline gap-3">
            <h1 className="truncate text-[22px] leading-tight tracking-[-0.02em] text-[#2A2926]">{d.number || "No number"}</h1>
            <StatusTag invoice={d} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span role="status" className={cx("type-micro mr-1", failed && dirty ? "text-[#9A4B3C]" : "text-[#6E6B64]")}>
            {saving ? "Saving…" : failed && dirty ? "Not saved" : dirty ? "Editing…" : "Saved"}
          </span>
          <Button onClick={() => save("docx")} disabled={!!busy}>
            <FileText className="h-3.5 w-3.5" strokeWidth={1.5} />
            {busy === "docx" ? "Making it…" : "Word"}
          </Button>
          <Button variant="primary" onClick={() => save("pdf")} disabled={!!busy}>
            <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
            {busy === "pdf" ? "Making it…" : "PDF"}
          </Button>
        </div>
      </header>
      {failed && dirty ? (
        <p role="alert" className="type-small border-b border-[#DEDAD3] px-5 py-2.5 text-[#9A4B3C] min-[1024px]:px-8">
          {failed}
        </p>
      ) : null}
      <div className="flex border-b border-[#DEDAD3] min-[1180px]:hidden" role="tablist" aria-label="Invoice">
        {(["edit", "preview"] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cx("type-micro h-11 flex-1 cursor-pointer border-b-2", tab === t ? "border-[#2A2926] text-[#2A2926]" : "border-transparent text-[#6E6B64]")}>
            {t === "edit" ? "Details" : "Preview"}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 min-[1180px]:grid-cols-[minmax(0,1fr)_minmax(0,46%)]">
        <div className={cx("min-h-0 overflow-y-auto", tab !== "edit" && "hidden min-[1180px]:block")}>
          <div className="mx-auto flex w-full max-w-[760px] flex-col gap-10 px-5 pb-24 pt-6 min-[1024px]:px-8">
            {/* Where it stands */}
            <div className="flex flex-col gap-3 border border-[#DEDAD3] bg-[#FBFAF7] p-4">
              {d.status === "draft" ? (
                <>
                  {missing.length ? (
                    <>
                      <p className="type-small text-[#2A2926]">Still to fill in before it goes out:</p>
                      <ul className="type-small flex flex-col gap-1 text-[#6E6B64]">
                        {missing.map((m) => (
                          <li key={m.text} className="flex gap-2">
                            <span aria-hidden className="mt-[7px] h-1 w-1 shrink-0 bg-[#9A4B3C]" />
                            <span>
                              {m.text}
                              {m.where === "details" ? (
                                <button type="button" onClick={() => go("/invoices/details")} className="ml-1.5 cursor-pointer text-[#52694F] underline underline-offset-4">
                                  Billing details
                                </button>
                              ) : null}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p className="type-small flex items-center gap-2 text-[#2A2926]">
                      <Check className="h-3.5 w-3.5 text-[#52694F]" strokeWidth={2} />
                      Everything's filled in. Download it, send it, then mark it as sent.
                    </p>
                  )}
                  <Button size="sm" className="w-fit" disabled={!!busy} onClick={() => move("sent", "Marked as sent")}>
                    Mark as sent
                  </Button>
                </>
              ) : (
                <>
                  <p className="type-small text-[#2A2926]">
                    {d.status === "sent"
                      ? `Sent${d.due_on ? ` · due ${longDate(d.due_on)}` : ""}. ${money(sum.due)} to come.`
                      : d.status === "paid"
                        ? `Paid${d.paid_on ? ` on ${longDate(d.paid_on)}` : ""}. The PDF now says so, and works as a receipt.`
                        : "Cancelled. Its number stays used, so the series has no gap."}{" "}
                    <span className="text-[#6E6B64]">Locked, so it matches what the client has.</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {d.status === "sent" ? (
                      <Button size="sm" variant="primary" disabled={!!busy} onClick={() => setPaying(todayIso())}>
                        Mark as paid
                      </Button>
                    ) : null}
                    {d.status === "paid" ? (
                      <Button size="sm" disabled={!!busy} onClick={() => move("sent", "Back to sent")}>
                        Not paid after all
                      </Button>
                    ) : null}
                    {d.status !== "paid" ? (
                      <Button
                        size="sm"
                        disabled={!!busy}
                        onClick={async () => {
                          if (await confirmDialog({ title: "Reopen as a draft?", body: "You can change it again. If the client already has this invoice, send them the new one.", confirm: "Reopen" })) move("draft", "Reopened as a draft");
                        }}
                      >
                        Reopen to edit
                      </Button>
                    ) : null}
                  </div>
                </>
              )}
            </div>

            <fieldset disabled={locked} className={cx("contents", locked && "[&_input]:text-[#6E6B64] [&_textarea]:text-[#6E6B64] [&_select]:text-[#6E6B64]")}>
              <Section title="Invoice">
                <div className="grid grid-cols-2 gap-4">
                  <FieldShell label="Number" htmlFor="iv-number">
                    <TextInput id="iv-number" value={d.number} onChange={(e) => set({ number: e.target.value })} autoComplete="off" maxLength={40} />
                  </FieldShell>
                  <FieldShell label="Currency" htmlFor="iv-currency">
                    <Select id="iv-currency" value={d.currency} onChange={(e) => set({ currency: e.target.value })}>
                      {CURRENCIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </Select>
                  </FieldShell>
                  <FieldShell label="Issued" htmlFor="iv-issued">
                    <TextInput
                      id="iv-issued"
                      type="date"
                      value={d.issued_on}
                      onChange={(e) => {
                        const v = e.target.value;
                        // The due date keeps the same number of days.
                        if (v) set({ issued_on: v, due_on: days !== null ? addDays(v, days) : d.due_on });
                      }}
                    />
                  </FieldShell>
                  <FieldShell label="Due" help={days !== null && days >= 0 ? `${days} day${days === 1 ? "" : "s"} to pay` : days !== null ? "This is before it's issued." : undefined} htmlFor="iv-due">
                    <TextInput id="iv-due" type="date" value={d.due_on ?? ""} onChange={(e) => set({ due_on: e.target.value || null })} />
                  </FieldShell>
                  <div className="col-span-2 min-[640px]:col-span-1">
                    <FieldShell label="Project" htmlFor="iv-project">
                      <TextInput id="iv-project" value={data.project} onChange={(e) => setData({ project: e.target.value })} />
                    </FieldShell>
                  </div>
                  <div className="col-span-2 min-[640px]:col-span-1">
                    <FieldShell label="Agreement or PO number (optional)" htmlFor="iv-ref">
                      <TextInput id="iv-ref" value={data.reference} onChange={(e) => setData({ reference: e.target.value })} placeholder="WS-2026-001" />
                    </FieldShell>
                  </div>
                </div>
              </Section>

              <Section title="Billed to">
                <div className="grid grid-cols-1 gap-4 min-[640px]:grid-cols-2">
                  <FieldShell label="Client's legal name" htmlFor="iv-name">
                    <TextInput id="iv-name" value={data.to.name} onChange={(e) => setTo({ name: e.target.value })} />
                  </FieldShell>
                  <FieldShell label="For the attention of" htmlFor="iv-attn">
                    <TextInput id="iv-attn" value={data.to.attn} onChange={(e) => setTo({ attn: e.target.value })} />
                  </FieldShell>
                  <div className="min-[640px]:col-span-2">
                    <FieldShell label="Address" htmlFor="iv-address">
                      <TextArea id="iv-address" minRows={2} value={data.to.address} onChange={(e) => setTo({ address: e.target.value })} placeholder={"Street and area\nCity, PIN code"} />
                    </FieldShell>
                  </div>
                  <FieldShell label="Country" htmlFor="iv-country">
                    <TextInput id="iv-country" value={data.to.country} onChange={(e) => setTo({ country: e.target.value, ...(/^india$/i.test(e.target.value.trim()) ? {} : { state: "" }) })} />
                  </FieldShell>
                  {india ? (
                    <FieldShell label="State" htmlFor="iv-state">
                      <Select id="iv-state" value={data.to.state} onChange={(e) => setTo({ state: e.target.value })}>
                        <option value="">Choose…</option>
                        {STATES.map(([c, n]) => (
                          <option key={c} value={c}>
                            {n}
                          </option>
                        ))}
                      </Select>
                    </FieldShell>
                  ) : null}
                  <FieldShell label={india ? "GSTIN (if they have one)" : "Tax number (optional)"} htmlFor="iv-gstin">
                    <TextInput
                      id="iv-gstin"
                      value={data.to.gstin}
                      autoComplete="off"
                      aria-invalid={india && !!gst}
                      onChange={(e) => {
                        const v = e.target.value.toUpperCase();
                        setTo({ gstin: v, ...(india && v.trim().length === 15 && !gstinProblem(v) ? { state: v.trim().slice(0, 2) } : {}) });
                      }}
                    />
                    {india && gst && data.to.gstin.trim().length >= 15 ? <p className="type-small text-[#9A4B3C]">{gst}</p> : null}
                  </FieldShell>
                  <FieldShell label="Email" htmlFor="iv-email">
                    <TextInput id="iv-email" type="email" value={data.to.email} onChange={(e) => setTo({ email: e.target.value })} />
                  </FieldShell>
                </div>
              </Section>

              <Section title="What it's for">
                <ul className="flex flex-col gap-5">
                  {data.items.map((it, i) => (
                    <li key={i} className="flex flex-col gap-2 border-b border-[#DEDAD3] pb-5">
                      <div className="flex items-center gap-1">
                        <span className="type-micro w-6 shrink-0 tabular-nums text-[#6E6B64]">{String(i + 1).padStart(2, "0")}</span>
                        <TextInput value={it.title} onChange={(e) => setItem(i, { title: e.target.value })} placeholder="e.g. Deposit — 40% of the project fee" aria-label={`Line ${i + 1}: what it's for`} />
                        {i ? (
                          <IconButton label="Move up" onClick={() => setData({ items: data.items.map((y, j) => (j === i - 1 ? it : j === i ? data.items[i - 1] : y)) })}>
                            <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </IconButton>
                        ) : null}
                        {data.items.length > 1 ? (
                          <IconButton label="Remove this line" onClick={() => setData({ items: data.items.filter((_, j) => j !== i) })}>
                            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </IconButton>
                        ) : null}
                      </div>
                      <div className="flex flex-col gap-2 pl-7">
                        <TextArea minRows={1} value={it.detail} onChange={(e) => setItem(i, { detail: e.target.value })} placeholder="More detail (optional)" aria-label={`Line ${i + 1}: detail`} />
                        <div className="grid grid-cols-[1fr_1fr] items-end gap-2 min-[560px]:grid-cols-[96px_72px_1fr_1fr]">
                          <FieldShell label="SAC" htmlFor={`iv-sac-${i}`}>
                            <TextInput id={`iv-sac-${i}`} value={it.sac} inputMode="numeric" onChange={(e) => setItem(i, { sac: e.target.value })} />
                          </FieldShell>
                          <FieldShell label="Qty" htmlFor={`iv-qty-${i}`}>
                            <NumberInput id={`iv-qty-${i}`} value={it.qty} onChange={(v) => setItem(i, { qty: v })} />
                          </FieldShell>
                          <FieldShell label={`Rate (${d.currency})`} htmlFor={`iv-rate-${i}`}>
                            <NumberInput id={`iv-rate-${i}`} money={d.currency} value={it.rate} onChange={(v) => setItem(i, { rate: v })} />
                          </FieldShell>
                          <p className="type-body flex h-[46px] items-center justify-end tabular-nums text-[#2A2926]">{money(sum.lines[i])}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <Button size="sm" variant="ghost" className="w-fit" onClick={() => setData({ items: [...data.items, newItem(profile.sac)] })}>
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Add a line
                </Button>
              </Section>

              <Section title="GST and total">
                <div className="grid grid-cols-1 gap-4 min-[640px]:grid-cols-2">
                  <FieldShell
                    label="GST"
                    help={TAX_MODES.find((t) => t.id === data.tax)?.help}
                    htmlFor="iv-tax"
                    aside={
                      suggested !== data.tax ? (
                        <button type="button" onClick={() => setData({ tax: suggested })} className="type-micro cursor-pointer text-[#52694F] underline underline-offset-4 disabled:hidden">
                          Suggested: {TAX_MODES.find((t) => t.id === suggested)?.label.split(" — ")[0]}
                        </button>
                      ) : undefined
                    }
                  >
                    <Select id="iv-tax" value={data.tax} onChange={(e) => setData({ tax: e.target.value as TaxMode })}>
                      {TAX_MODES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </Select>
                  </FieldShell>
                  {data.tax === "intra" || data.tax === "inter" ? (
                    <FieldShell label="GST rate (%)" htmlFor="iv-gst">
                      <NumberInput id="iv-gst" value={data.gstRate} onChange={(v) => setData({ gstRate: v })} />
                    </FieldShell>
                  ) : (
                    <span className="hidden min-[640px]:block" />
                  )}
                  <FieldShell label="Discount" htmlFor="iv-disc">
                    <div className="grid grid-cols-[1fr_88px] gap-2">
                      <NumberInput id="iv-disc" money={data.discount.kind === "amount" ? d.currency : undefined} value={data.discount.value} onChange={(v) => setData({ discount: { ...data.discount, value: v } })} />
                      <Select aria-label="Discount in" value={data.discount.kind} onChange={(e) => setData({ discount: { ...data.discount, kind: e.target.value as "percent" | "amount" } })}>
                        <option value="percent">%</option>
                        <option value="amount">{d.currency}</option>
                      </Select>
                    </div>
                  </FieldShell>
                  <FieldShell label="Already received" help="An advance the client has paid towards this invoice." htmlFor="iv-received">
                    <NumberInput id="iv-received" money={d.currency} value={data.received} onChange={(v) => setData({ received: v })} />
                  </FieldShell>
                </div>
                {d.currency === "INR" ? <Toggle checked={data.round} onChange={(v) => setData({ round: v })} label="Round the total to the nearest rupee" /> : null}
                <dl className="type-body flex flex-col border-t border-[#DEDAD3] tabular-nums">
                  {[
                    ["Subtotal", money(sum.subtotal)],
                    ...(sum.discount ? [["Discount", money(-sum.discount)]] : []),
                    ...sum.taxes.map((t) => [t.label, money(t.amount)]),
                    ...(sum.roundOff ? [["Round off", money(sum.roundOff)]] : []),
                    ...(sum.received ? [["Total", money(sum.total)], ["Already received", money(-sum.received)]] : []),
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between border-b border-[#DEDAD3] py-2">
                      <dt className="text-[#6E6B64]">{k}</dt>
                      <dd className="text-[#2A2926]">{v}</dd>
                    </div>
                  ))}
                  <div className="flex items-baseline justify-between pt-3">
                    <dt className="text-[#2A2926]">{sum.received ? "Balance due" : "Total due"}</dt>
                    <dd className="text-[24px] tracking-[-0.02em] text-[#2A2926]">{money(sum.due)}</dd>
                  </div>
                </dl>
              </Section>

              <Section title="Words at the end">
                <FieldShell label="Note to the client (optional)" htmlFor="iv-note">
                  <TextArea id="iv-note" minRows={2} value={data.note} onChange={(e) => setData({ note: e.target.value })} />
                </FieldShell>
                <FieldShell label="Payment terms" help="{number}, {due} and {email} fill themselves in." htmlFor="iv-terms">
                  <TextArea id="iv-terms" minRows={3} value={data.terms} onChange={(e) => setData({ terms: e.target.value })} />
                </FieldShell>
                <Toggle checked={data.signature} onChange={(v) => setData({ signature: v })} label="Signature line" />
              </Section>
            </fieldset>

            <div className="flex flex-wrap gap-2 border-t border-[#DEDAD3] pt-6">
              <Button
                size="sm"
                disabled={!!busy}
                onClick={() =>
                  act(async () => {
                    const next = await duplicateInvoice(latest.current);
                    toast(`Copied as ${next.number}`);
                    go(`/invoices/${next.id}`);
                  })
                }
              >
                <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                Duplicate
              </Button>
              {d.status === "draft" ? (
                <Button
                  size="sm"
                  variant="danger"
                  disabled={!!busy}
                  onClick={async () => {
                    if (!(await confirmDialog({ title: `Delete ${d.number}?`, body: "This draft goes for good. The client project stays.", confirm: "Delete", danger: true }))) return;
                    setBusy("status");
                    try {
                      if (running.current) await running.current.catch(() => undefined);
                      saved.current = JSON.stringify(latest.current);
                      await deleteInvoice(latest.current, projects);
                      toast("Draft deleted");
                      go("/invoices");
                    } catch (e) {
                      toast(errorText(e), "error");
                      setBusy("");
                    }
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Delete this draft
                </Button>
              ) : d.status === "sent" ? (
                <Button
                  size="sm"
                  variant="danger"
                  disabled={!!busy}
                  onClick={async () => {
                    if (await confirmDialog({ title: `Cancel ${d.number}?`, body: "It stays on record as cancelled and its number isn't used again. The project's payment goes back to “not invoiced”.", confirm: "Cancel the invoice", danger: true }))
                      move("void", "Invoice cancelled");
                  }}
                >
                  Cancel this invoice
                </Button>
              ) : null}
            </div>
          </div>
        </div>

        <div className={cx("min-h-0 overflow-y-auto border-[#DEDAD3] bg-[#ECE9E3] p-4 min-[1180px]:border-l min-[1180px]:p-6", tab !== "preview" && "hidden min-[1180px]:block")}>
          <div className="mx-auto max-w-[760px]">
            <PreviewGuard>
              <Suspense fallback={<p className="type-small p-6 text-[#6E6B64]">Opening the preview…</p>}>
                <Sheets invoice={shown} profile={profile} />
              </Suspense>
            </PreviewGuard>
          </div>
        </div>
      </div>

      <Modal
        open={paying !== null}
        onClose={() => setPaying(null)}
        title="When was it paid?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPaying(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!paying}
              onClick={() => {
                const on = paying ?? undefined;
                setPaying(null);
                move("paid", "Marked as paid", on);
              }}
            >
              Mark as paid
            </Button>
          </>
        }
      >
        <FieldShell label="Payment date" help={`${money(sum.due)} received in full.`} htmlFor="iv-paid">
          <TextInput id="iv-paid" type="date" value={paying ?? ""} max={todayIso()} onChange={(e) => setPaying(e.target.value)} />
        </FieldShell>
      </Modal>
    </div>
  );
};
