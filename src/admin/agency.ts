import { useMemo, useSyncExternalStore } from "react";
import { supabase } from "./supabase";

/* The studio's back office: leads and client projects. Loaded when a screen
   needs them (not at sign-in), so the CMS still opens if the agency tables
   haven't been set up yet — the screens then say how to set them up. */

export const LEAD_STATUSES = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Replied" },
  { id: "call", label: "Call booked" },
  { id: "proposal", label: "Proposal sent" },
  { id: "won", label: "Won" },
  { id: "lost", label: "Lost" },
  { id: "spam", label: "Spam" },
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number]["id"];

export interface Lead {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  email: string;
  company: string | null;
  needs: string[];
  budget: string | null;
  timeline: string | null;
  message: string | null;
  source: string;
  page: string | null;
  referrer: string | null;
  utm: Record<string, string>;
  status: LeadStatus;
  value: number | null;
  next_action: string | null;
  next_action_on: string | null;
  notes: string | null;
  lost_reason: string | null;
}

export interface Activity {
  id: number;
  lead_id: string;
  created_at: string;
  kind: "note" | "status" | "email" | "call" | "meeting";
  body: string;
}

export const STAGES = [
  { id: "agreement", label: "Agreement" },
  { id: "kickoff", label: "Kick-off" },
  { id: "design", label: "Design" },
  { id: "build", label: "Build" },
  { id: "launch", label: "Launch" },
  { id: "care", label: "Care" },
  { id: "done", label: "Done" },
  { id: "paused", label: "Paused" },
] as const;
export type Stage = (typeof STAGES)[number]["id"];

export interface Deliverable {
  title: string;
  due: string;
  done: boolean;
}
export interface Milestone {
  label: string;
  share: number;
  amount: number;
  invoiced_on: string;
  paid_on: string;
  /** The invoice made for this payment, once there is one. */
  invoice_id?: string;
}
export interface ClientProject {
  id: string;
  created_at: string;
  updated_at: string;
  lead_id: string | null;
  name: string;
  client: string;
  contact_name: string | null;
  contact_email: string | null;
  stage: Stage;
  starts_on: string | null;
  due_on: string | null;
  fee: number | null;
  currency: string;
  deliverables: Deliverable[];
  milestones: Milestone[];
  links: { label: string; url: string }[];
  notes: string | null;
}

interface State {
  leads: Lead[] | null;
  projects: ClientProject[] | null;
  /** Set when the tables aren't there yet (migration not run). */
  missing: boolean;
  error: string | null;
}
let state: State = { leads: null, projects: null, missing: false, error: null };
const subs = new Set<() => void>();
const set = (p: Partial<State>) => {
  state = { ...state, ...p };
  subs.forEach((f) => f());
};
export const useAgency = <T,>(pick: (s: State) => T) =>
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

export async function loadAgency() {
  const [l, p] = await Promise.all([
    sb().from("leads").select("*").order("created_at", { ascending: false }).limit(500),
    sb().from("client_projects").select("*").order("created_at", { ascending: false }),
  ]);
  if (isMissing(l.error) || isMissing(p.error)) return set({ missing: true, leads: [], projects: [], error: null });
  if (l.error || p.error) return set({ error: (l.error ?? p.error)!.message });
  set({ leads: (l.data ?? []) as Lead[], projects: (p.data ?? []) as ClientProject[], missing: false, error: null });
}

/* Leads ------------------------------------------------------------------ */
export async function updateLead(id: string, patch: Partial<Lead>) {
  const { data, error } = await sb().from("leads").update(patch).eq("id", id).select("*").single();
  if (error) throw error;
  set({ leads: (state.leads ?? []).map((x) => (x.id === id ? (data as Lead) : x)) });
}

export async function addLead(input: Partial<Lead> & { name: string; email: string }) {
  const { data, error } = await sb()
    .from("leads")
    .insert({ needs: [], source: "manual", ...input })
    .select("*")
    .single();
  if (error) throw error;
  set({ leads: [data as Lead, ...(state.leads ?? [])] });
  return data as Lead;
}

export async function deleteLead(id: string) {
  const { error } = await sb().from("leads").delete().eq("id", id);
  if (error) throw error;
  set({ leads: (state.leads ?? []).filter((x) => x.id !== id) });
}

export async function listActivity(leadId: string): Promise<Activity[]> {
  const { data, error } = await sb().from("lead_activity").select("*").eq("lead_id", leadId).order("created_at", { ascending: false }).limit(100);
  if (error) throw error;
  return (data ?? []) as Activity[];
}

export async function logActivity(leadId: string, kind: Activity["kind"], body: string) {
  const { error } = await sb().from("lead_activity").insert({ lead_id: leadId, kind, body });
  if (error) throw error;
}

/* Client projects --------------------------------------------------------- */
/** 40 / 30 / 30, as in the project agreement. */
export const defaultMilestones = (fee: number): Milestone[] =>
  [
    ["Deposit — on signing", 40],
    ["Design approval", 30],
    ["Before launch", 30],
  ].map(([label, share]) => ({ label: label as string, share: share as number, amount: Math.round((fee * (share as number)) / 100), invoiced_on: "", paid_on: "" }));

export const defaultDeliverables = (): Deliverable[] =>
  ["Discovery & strategy", "Brand identity", "Website design", "Website build", "Launch & handover"].map((title) => ({ title, due: "", done: false }));

export async function createClientProject(input: Partial<ClientProject> & { name: string }) {
  const fee = Number(input.fee ?? 0);
  const { data, error } = await sb()
    .from("client_projects")
    .insert({
      stage: "agreement",
      client: "",
      deliverables: defaultDeliverables(),
      milestones: fee ? defaultMilestones(fee) : [],
      links: [],
      ...input,
    })
    .select("*")
    .single();
  if (error) throw error;
  set({ projects: [data as ClientProject, ...(state.projects ?? [])] });
  return data as ClientProject;
}

export async function updateClientProject(id: string, patch: Partial<ClientProject>) {
  const { data, error } = await sb().from("client_projects").update(patch).eq("id", id).select("*").single();
  if (error) throw error;
  set({ projects: (state.projects ?? []).map((x) => (x.id === id ? (data as ClientProject) : x)) });
}

export async function deleteClientProject(id: string) {
  const { error } = await sb().from("client_projects").delete().eq("id", id);
  if (error) throw error;
  set({ projects: (state.projects ?? []).filter((x) => x.id !== id) });
}

/** Won a lead? Start its project, carrying the details over. */
export async function leadToProject(lead: Lead) {
  const p = await createClientProject({
    name: lead.company ? `${lead.company} — ${lead.needs[0] ?? "project"}` : `${lead.name} — project`,
    client: lead.company ?? lead.name,
    contact_name: lead.name,
    contact_email: lead.email,
    lead_id: lead.id,
    fee: lead.value ?? null,
    milestones: lead.value ? defaultMilestones(lead.value) : [],
    notes: lead.message ? `From the brief:\n${lead.message}` : null,
  });
  if (lead.status !== "won") await updateLead(lead.id, { status: "won" });
  return p;
}

/* Numbers for the overview ------------------------------------------------ */
export const money = (n: number | null | undefined, cur = "INR") =>
  n == null || Number.isNaN(n) ? "—" : new Intl.NumberFormat(cur === "INR" ? "en-IN" : "en-US", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(n);

/** The overview numbers, recomputed only when leads or projects change. */
export function useAgencySummary() {
  const leads = useAgency((s) => s.leads);
  const projects = useAgency((s) => s.projects);
  return useMemo(() => agencySummary({ leads, projects }), [leads, projects]);
}

export function agencySummary(s: Pick<State, "leads" | "projects">) {
  const leads = s.leads ?? [];
  const projects = s.projects ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const open = leads.filter((l) => !["won", "lost", "spam"].includes(l.status));
  const fresh = leads.filter((l) => l.status === "new");
  const due = open.filter((l) => l.next_action_on && l.next_action_on <= today);
  const pipeline = open.reduce((n, l) => n + (Number(l.value) || 0), 0);
  const active = projects.filter((p) => !["done", "paused"].includes(p.stage));
  const toInvoice = active.flatMap((p) => p.milestones.filter((m) => !m.invoiced_on).map((m) => ({ p, m })));
  const unpaid = projects.flatMap((p) => p.milestones.filter((m) => m.invoiced_on && !m.paid_on).map((m) => ({ p, m })));
  const unpaidTotal = unpaid.reduce((n, x) => n + (Number(x.m.amount) || 0), 0);
  const won = leads.filter((l) => l.status === "won").length;
  const closed = leads.filter((l) => l.status === "won" || l.status === "lost").length;
  return { open, fresh, due, pipeline, active, toInvoice, unpaid, unpaidTotal, winRate: closed ? Math.round((won / closed) * 100) : null };
}

export function leadsCsv(leads: Lead[]) {
  const cols: (keyof Lead)[] = ["created_at", "status", "name", "email", "company", "needs", "budget", "timeline", "value", "source", "page", "referrer", "next_action", "next_action_on", "message", "notes"];
  const cell = (v: unknown) => {
    const s = Array.isArray(v) ? v.join("; ") : v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(","), ...leads.map((l) => cols.map((c) => cell(l[c])).join(","))].join("\n");
}
