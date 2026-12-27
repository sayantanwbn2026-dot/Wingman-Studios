import { useMemo, useSyncExternalStore } from "react";
import { updateClientProject, useAgency, type ClientProject, type Milestone } from "./agency";
import { EMPTY_PROFILE, addDays, isOverdue, newItem, nextNumber, senderOf, suggestTax, todayIso, totalsOf, withDefaults, type BillingProfile, type Invoice, type InvoiceData } from "./invoice/model";
import { supabase } from "./supabase";

/* Invoices and the studio's billing details. Loaded when a screen needs them,
   like the rest of the back office, so the CMS opens with or without them. */

interface State {
  invoices: Invoice[] | null;
  profile: BillingProfile;
  /** False until Billing details have been saved once. */
  profileSaved: boolean;
  /** Set when the tables aren't there yet (migration not run). */
  missing: boolean;
  error: string | null;
}
let state: State = { invoices: null, profile: EMPTY_PROFILE, profileSaved: false, missing: false, error: null };
const subs = new Set<() => void>();
const set = (p: Partial<State>) => {
  state = { ...state, ...p };
  subs.forEach((f) => f());
};
export const useInvoices = <T,>(pick: (s: State) => T) =>
  useSyncExternalStore(
    (l) => {
      subs.add(l);
      return () => {
        subs.delete(l);
      };
    },
    () => pick(state),
    () => pick(state)
  );

const sb = () => {
  if (!supabase) throw new Error("The CMS isn't connected to Supabase yet.");
  return supabase;
};
const isMissing = (e: { code?: string; message?: string } | null) => !!e && (e.code === "42P01" || e.code === "PGRST205" || /does not exist|schema cache/i.test(e.message ?? ""));
const isTaken = (e: { code?: string } | null) => e?.code === "23505";

const read = (row: unknown, profile: BillingProfile): Invoice => {
  const r = row as Invoice;
  return { ...r, total: Number(r.total) || 0, data: withDefaults(r.data, profile) };
};

export async function loadInvoices() {
  const [i, p] = await Promise.all([
    sb().from("invoices").select("*").order("issued_on", { ascending: false }).order("created_at", { ascending: false }).limit(1000),
    sb().from("billing_profile").select("*").limit(1),
  ]);
  if (isMissing(i.error) || isMissing(p.error)) return set({ missing: true, invoices: [], error: null });
  if (i.error || p.error) return set({ error: (i.error ?? p.error)!.message });
  const row = (p.data ?? [])[0] as { data?: Partial<BillingProfile> } | undefined;
  const profile = { ...EMPTY_PROFILE, ...row?.data };
  set({ invoices: (i.data ?? []).map((x) => read(x, profile)), profile, profileSaved: !!row, missing: false, error: null });
}

export async function saveProfile(profile: BillingProfile) {
  const { error } = await sb().from("billing_profile").upsert({ id: true, data: profile }, { onConflict: "id" });
  if (error) throw error;
  set({ profile, profileSaved: true });
}

const columns = (inv: Pick<Invoice, "number" | "status" | "issued_on" | "due_on" | "paid_on" | "currency" | "data" | "client_project_id">) => ({
  number: inv.number.trim(),
  status: inv.status,
  issued_on: inv.issued_on,
  due_on: inv.due_on || null,
  paid_on: inv.paid_on || null,
  currency: inv.currency,
  client_project_id: inv.client_project_id,
  client: inv.data.to.name.trim().slice(0, 200),
  total: totalsOf(inv.data, inv.currency, inv.data.from ?? state.profile).total,
  data: inv.data,
});
const numbers = () => (state.invoices ?? []).map((x) => x.number);

async function insert(make: (number: string) => Parameters<typeof columns>[0], issuedOn: string) {
  // Someone else may have just used this number: try the next one.
  const taken = numbers();
  for (let i = 0; ; i++) {
    const number = nextNumber(state.profile.prefix, issuedOn, taken);
    const { data, error } = await sb().from("invoices").insert(columns(make(number))).select("*").single();
    if (!error) {
      const inv = read(data, state.profile);
      set({ invoices: [inv, ...(state.invoices ?? [])] });
      return inv;
    }
    if (!isTaken(error) || i > 20) throw error;
    taken.push(number);
  }
}

/** The project's last invoice knows the client's address and GSTIN. */
const lastFor = (project: ClientProject) =>
  (state.invoices ?? []).find((x) => x.client_project_id === project.id) ?? (state.invoices ?? []).find((x) => !!project.client && x.client.toLowerCase() === project.client.trim().toLowerCase());

/** A new draft — blank, for a project, or for one of its payment milestones. */
export async function createInvoice(project?: ClientProject, milestone?: number) {
  if (state.invoices === null) await loadInvoices();
  const p = state.profile;
  const issued = todayIso();
  const m = project && milestone !== undefined ? project.milestones[milestone] : undefined;
  const before = project ? lastFor(project) : undefined;
  const to: InvoiceData["to"] = before
    ? { ...before.data.to }
    : { name: project?.client ?? "", attn: project?.contact_name ?? "", address: "", state: "", country: "India", gstin: "", email: project?.contact_email ?? "" };
  const data = withDefaults(
    {
      to,
      project: project?.name ?? "",
      reference: before?.data.reference ?? "",
      items: [m ? { ...newItem(p.sac), title: m.share && !m.label.includes("%") ? `${m.label} (${m.share}% of the project fee)` : m.label, rate: Number(m.amount) || 0 } : newItem(p.sac)],
      tax: suggestTax(p, to),
    },
    p
  );
  const inv = await insert(
    (number) => ({ number, status: "draft", issued_on: issued, due_on: addDays(issued, Math.max(0, p.dueDays)), paid_on: null, currency: project?.currency ?? "INR", data, client_project_id: project?.id ?? null }),
    issued
  );
  if (project && m) await updateClientProject(project.id, { milestones: project.milestones.map((x, i) => (i === milestone ? { ...x, invoice_id: inv.id } : x)) });
  return inv;
}

export const duplicateInvoice = (inv: Invoice) => {
  const issued = todayIso();
  return insert(
    (number) => ({ ...inv, number, status: "draft", issued_on: issued, due_on: addDays(issued, Math.max(0, state.profile.dueDays)), paid_on: null, data: { ...inv.data, from: null, received: 0 } }),
    issued
  );
};

export async function updateInvoice(inv: Invoice) {
  const { data, error } = await sb().from("invoices").update(columns(inv)).eq("id", inv.id).select("*").single();
  if (isTaken(error)) throw new Error(`Another invoice already uses the number ${inv.number.trim()}.`);
  if (error) throw error;
  const next = read(data, state.profile);
  set({ invoices: (state.invoices ?? []).map((x) => (x.id === inv.id ? next : x)) });
  return next;
}

/** Keeps the project's payment row in step: invoiced when sent, paid when paid. */
async function syncMilestone(inv: Invoice, projects: ClientProject[] | null, patch: (m: Milestone) => Milestone) {
  const p = (projects ?? []).find((x) => x.milestones.some((m) => m.invoice_id === inv.id));
  if (p) await updateClientProject(p.id, { milestones: p.milestones.map((m) => (m.invoice_id === inv.id ? patch(m) : m)) });
}

export async function setInvoiceStatus(inv: Invoice, status: Invoice["status"], projects: ClientProject[] | null, paidOn?: string) {
  const next = await updateInvoice({
    ...inv,
    status,
    paid_on: status === "paid" ? paidOn || todayIso() : null,
    // Sent invoices keep the studio's details as they were that day.
    data: { ...inv.data, from: status === "draft" ? null : senderOf(inv, state.profile) },
  });
  await syncMilestone(next, projects, (m) => ({
    ...m,
    invoiced_on: status === "draft" || status === "void" ? "" : next.issued_on,
    paid_on: status === "paid" ? next.paid_on ?? "" : "",
    invoice_id: status === "void" ? undefined : m.invoice_id,
  }));
  return next;
}

export async function deleteInvoice(inv: Invoice, projects: ClientProject[] | null) {
  const { data, error } = await sb().from("invoices").delete().eq("id", inv.id).select("id");
  if (error) throw error;
  if (!data?.length) throw new Error("Only drafts can be deleted. Cancel this invoice instead.");
  set({ invoices: (state.invoices ?? []).filter((x) => x.id !== inv.id) });
  await syncMilestone(inv, projects, (m) => ({ ...m, invoice_id: undefined }));
}

/** What's owed, what's late and what came in this financial year, in rupees
 *  unless the studio only bills in another currency. */
export function useInvoiceSummary() {
  const invoices = useInvoices((s) => s.invoices);
  return useMemo(() => {
    const all = invoices ?? [];
    const due = (x: Invoice) => totalsOf(x.data, x.currency, x.data.from ?? EMPTY_PROFILE).due;
    const add = (list: Invoice[], of: (x: Invoice) => number) => {
      const by = new Map<string, number>();
      for (const x of list) by.set(x.currency, (by.get(x.currency) ?? 0) + of(x));
      return [...by.entries()].sort(([a], [b]) => (a === "INR" ? -1 : b === "INR" ? 1 : a.localeCompare(b)));
    };
    const now = todayIso();
    const yearStart = `${Number(now.slice(5, 7)) >= 4 ? now.slice(0, 4) : Number(now.slice(0, 4)) - 1}-04-01`;
    const sent = all.filter((x) => x.status === "sent");
    const late = sent.filter(isOverdue);
    return {
      drafts: all.filter((x) => x.status === "draft").length,
      sent: sent.length,
      late: late.length,
      owed: add(sent, due),
      overdue: add(late, due),
      received: add(
        all.filter((x) => x.status === "paid" && (x.paid_on ?? "") >= yearStart),
        (x) => x.total
      ),
    };
  }, [invoices]);
}

export const useProjectInvoices = (id: string) => {
  const invoices = useInvoices((s) => s.invoices);
  return useMemo(() => (invoices ?? []).filter((x) => x.client_project_id === id), [invoices, id]);
};
export const useClientProjects = () => useAgency((s) => s.projects);
