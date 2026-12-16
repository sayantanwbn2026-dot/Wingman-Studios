import { SUPABASE_ANON_KEY, SUPABASE_URL } from "../cms/config";

/* Sending a brief to the studio.

   First choice: /api/lead (stores it and tells the studio by email or chat).
   If that isn't there (local dev, another host), it is written straight into
   the leads table, which visitors may add to but never read. If both fail,
   the caller falls back to the visitor's own email app. */

export interface LeadInput {
  name: string;
  email: string;
  company: string;
  needs: string[];
  budget: string;
  timeline: string;
  message: string;
  source?: string;
}

/* Where the visitor arrived: the first page and any campaign tags. Read once
   when the site loads; the site moves between pages without reloading, so
   this survives until the brief is sent. Kept in memory only. */
const landing = (() => {
  if (typeof window === "undefined") return { page: "", referrer: "", utm: {} as Record<string, string> };
  const q = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
    const v = q.get(k);
    if (v) utm[k] = v.slice(0, 200);
  }
  const ref = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : "";
  return { page: window.location.pathname, referrer: ref.slice(0, 500), utm };
})();

const withTimeout = (ms: number) => {
  const c = new AbortController();
  const t = window.setTimeout(() => c.abort(), ms);
  return { signal: c.signal, done: () => window.clearTimeout(t) };
};

export type SendResult = "sent" | "rate-limited" | "failed";

export async function sendLead(input: LeadInput, guard: { website: string; startedAt: number }): Promise<SendResult> {
  const lead = { ...input, source: input.source || "website", page: landing.page, referrer: landing.referrer, utm: landing.utm };
  // 1. The studio's endpoint.
  try {
    const t = withTimeout(9000);
    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...lead, ...guard }),
      signal: t.signal,
    });
    t.done();
    if (res.ok) return "sent";
    if (res.status === 429) return "rate-limited";
    if (res.status === 400) return "failed";
  } catch {
    /* not deployed here, or offline: try the next way */
  }
  if (guard.website) return "sent"; // a bot filled the hidden field
  // 2. Straight into the database.
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return "failed";
  try {
    const t = withTimeout(9000);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
      method: "POST",
      headers: { apikey: SUPABASE_ANON_KEY, authorization: `Bearer ${SUPABASE_ANON_KEY}`, "content-type": "application/json", prefer: "return=minimal" },
      body: JSON.stringify(lead),
      signal: t.signal,
    });
    t.done();
    if (res.ok) return "sent";
    const text = await res.text().catch(() => "");
    return /too many/i.test(text) ? "rate-limited" : "failed";
  } catch {
    return "failed";
  }
}
