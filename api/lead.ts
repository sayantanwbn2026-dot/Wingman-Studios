/* POST /api/lead — a brief from the contact page.

   1. Checks it (honeypot, time on the form, lengths, email).
   2. Stores it in Supabase (public.leads — visitors may only insert).
   3. Tells the studio, with whatever is configured in Vercel's environment
      variables (all optional):
        RESEND_API_KEY + LEAD_NOTIFY_TO + LEAD_FROM   email to the studio
        LEAD_AUTOREPLY=1                               a short "got it" email to the visitor
        LEAD_WEBHOOK_URL                               Slack / Discord / Google Chat incoming webhook
   The site falls back to writing to Supabase directly, then to the visitor's
   email app, if this endpoint is unreachable. */

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "https://yebllvfefexyorvgqcqj.supabase.co";
const SUPABASE_KEY =
  process.env.SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllYmxsdmZlZmV4eW9ydmdxY3FqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTk2NDksImV4cCI6MjExMTg5NTY0OX0.HzUBmjfawGfIlQ_ZQvdPSjufMMO2ATlQVRW6GZLhsu0";

type Lead = {
  name: string;
  email: string;
  company: string;
  needs: string[];
  budget: string;
  timeline: string;
  message: string;
  source: string;
  page: string;
  referrer: string;
  utm: Record<string, string>;
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function clean(body: Record<string, unknown>): Lead | string {
  const lead: Lead = {
    name: str(body.name, 200),
    email: str(body.email, 320),
    company: str(body.company, 200),
    needs: Array.isArray(body.needs) ? body.needs.slice(0, 12).map((n) => str(n, 80)).filter(Boolean) : [],
    budget: str(body.budget, 120),
    timeline: str(body.timeline, 120),
    message: str(body.message, 5000),
    source: str(body.source, 60) || "website",
    page: str(body.page, 500),
    referrer: str(body.referrer, 500),
    utm: {},
  };
  if (body.utm && typeof body.utm === "object") {
    for (const [k, v] of Object.entries(body.utm as Record<string, unknown>).slice(0, 8)) if (/^utm_[a-z]+$/.test(k)) lead.utm[k] = str(v, 200);
  }
  if (!lead.name) return "name";
  if (!EMAIL.test(lead.email)) return "email";
  if (lead.message.length < 10) return "message";
  return lead;
}

async function notify(lead: Lead) {
  const lines = [
    `${lead.name}${lead.company ? ` · ${lead.company}` : ""} <${lead.email}>`,
    lead.needs.length ? `Needs: ${lead.needs.join(", ")}` : "",
    lead.budget ? `Budget: ${lead.budget}` : "",
    lead.timeline ? `Timeline: ${lead.timeline}` : "",
    "",
    lead.message,
    "",
    `From ${lead.page || "the site"}${lead.utm.utm_source ? ` · ${lead.utm.utm_source}/${lead.utm.utm_medium ?? ""}` : ""}${lead.referrer ? ` · via ${lead.referrer}` : ""}`,
  ].filter((l, i, a) => l !== "" || (i > 0 && a[i - 1] !== ""));
  const jobs: Promise<unknown>[] = [];
  const key = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_NOTIFY_TO;
  const from = process.env.LEAD_FROM;
  if (key && to && from) {
    const send = (payload: Record<string, unknown>) =>
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
    jobs.push(
      send({
        from,
        to: to.split(",").map((s) => s.trim()),
        reply_to: lead.email,
        subject: `New brief — ${lead.company || lead.name}${lead.budget ? ` · ${lead.budget}` : ""}`,
        text: lines.join("\n"),
      })
    );
    if (process.env.LEAD_AUTOREPLY === "1") {
      jobs.push(
        send({
          from,
          to: lead.email,
          subject: "We've got your brief",
          html: `<p>Hi ${esc(lead.name.split(" ")[0])},</p><p>Thanks for the brief — it's with both founders now. We'll reply within one working day, usually with a few questions.</p><p>— Wingman Studio</p>`,
          text: `Hi ${lead.name.split(" ")[0]},\n\nThanks for the brief — it's with both founders now. We'll reply within one working day, usually with a few questions.\n\n— Wingman Studio`,
        })
      );
    }
  }
  const hook = process.env.LEAD_WEBHOOK_URL;
  if (hook) {
    const text = `*New brief* — ${lines.join("\n")}`;
    jobs.push(fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, content: text }) }));
  }
  // A failed notification never fails the brief: it's already stored.
  await Promise.allSettled(jobs);
}

export async function POST(request: Request): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json(400, { ok: false, error: "bad-json" });
  }
  // Bots fill the hidden field, and send the form faster than a person can.
  if (str(body.website, 200)) return json(200, { ok: true });
  const started = Number(body.startedAt);
  if (Number.isFinite(started) && Date.now() - started < 2500) return json(200, { ok: true });

  const lead = clean(body);
  if (typeof lead === "string") return json(400, { ok: false, error: `invalid-${lead}` });

  const res = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      authorization: `Bearer ${SUPABASE_KEY}`,
      "content-type": "application/json",
      prefer: "return=minimal",
    },
    body: JSON.stringify(lead),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    if (/too many/i.test(detail)) return json(429, { ok: false, error: "rate-limited" });
    return json(502, { ok: false, error: "store-failed" });
  }
  await notify(lead);
  return json(200, { ok: true });
}

export function GET(): Response {
  return json(405, { ok: false, error: "POST a brief here" });
}
