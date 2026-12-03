import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Check, Copy } from "lucide-react";
import React, { useEffect, useId, useMemo, useState } from "react";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { Faq } from "../components/Faq";
import { ContextRow, TYPE, pad2 } from "../components/page/kit";
import { RollingText } from "../components/RollingText";
import { StudioClock } from "../components/StudioClock";
import { SOCIAL_LINKS, STUDIO_EMAIL } from "../data/studioData";
import { scrollToSection, useReducedMotion } from "../hooks/useStudioUtils";
import { EASE_EDITORIAL, Reveal, Stagger, StaggerItem } from "../motion/primitives";

const NEEDS = ["Website", "Brand identity", "Marketing & growth", "Design system", "Not sure yet"];
const BUDGETS = ["Under €25k", "€25–60k", "€60k+", "Not sure yet"];
const TIMELINES = ["As soon as possible", "1–3 months", "3+ months", "Flexible"];
const NEXT_STEPS = [
  { title: "We reply", text: "Within one working day, usually with a few questions." },
  { title: "A first call", text: "Thirty minutes with both founders. No deck, just your problem." },
  { title: "A written plan", text: "Scope, timeline and a fixed price within a week." },
];

/* Studio hours: Monday to Friday, 10:00–19:00 India time. */
function studioOpen(now = new Date()) {
  const ist = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60_000);
  const day = ist.getDay();
  const h = ist.getHours() + ist.getMinutes() / 60;
  return day >= 1 && day <= 5 && h >= 10 && h < 19;
}

type Brief = {
  name: string;
  email: string;
  company: string;
  needs: string[];
  budget: string;
  timeline: string;
  message: string;
};
const EMPTY: Brief = { name: "", email: "", company: "", needs: [], budget: "", timeline: "", message: "" };

const composeBody = (b: Brief) =>
  [
    `Name: ${b.name}`,
    `Email: ${b.email}`,
    b.company ? `Company: ${b.company}` : null,
    `Looking for: ${b.needs.join(", ")}`,
    b.budget ? `Budget: ${b.budget}` : null,
    b.timeline ? `Timeline: ${b.timeline}` : null,
    "",
    b.message,
  ]
    .filter((x) => x !== null)
    .join("\n");

/* Contact: a brief you can fill in in a minute, beside everything you'd
   otherwise have to look for — the address, the hours, what happens next.
   The form writes the brief into an email for you; nothing is sent anywhere
   without you pressing send. */
const answered = (b: Brief) =>
  [b.name.trim() && b.email.trim(), b.needs.length, b.budget, b.timeline, b.message.trim().length >= 10].filter(Boolean).length;

/* Is the studio open right now (Mon–Fri, 10:00–19:00 IST), and if not,
   when will a reply come? Re-checked every minute. */
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function studioStatus(): { open: boolean; line: string } {
  let day = new Date().getDay();
  let hour = new Date().getHours();
  try {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    day = DAYS.indexOf(parts.find((p) => p.type === "weekday")?.value ?? "Mon");
    hour = Number(parts.find((p) => p.type === "hour")?.value ?? 12);
  } catch {
    /* fall back to the visitor's clock */
  }
  const weekday = day >= 1 && day <= 5;
  if (weekday && hour >= 10 && hour < 19) return { open: true, line: "Studio open — expect a reply today" };
  if (weekday && hour < 10) return { open: false, line: "Opens at 10:00 — reply this morning" };
  if (day === 5 || day === 6 || day === 0) return { open: false, line: "Closed for the weekend — reply Monday" };
  return { open: false, line: "Closed for the night — reply tomorrow morning" };
}

function useStudioStatus() {
  const [st, setSt] = useState(studioStatus);
  useEffect(() => {
    const t = window.setInterval(() => setSt(studioStatus()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return st;
}

/* Contact masthead, built like the About cover: the context row, the ask
   in lead type on the right two-thirds, then one quiet row of the three ways
   to reach us — the address (with copy), the studio right now (time in
   India, open or closed, when to expect a reply), and the brief below. */
const ContactMasthead: React.FC = () => {
  const reduced = useReducedMotion();
  const status = useStudioStatus();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${STUDIO_EMAIL}`;
    }
  };
  const cell = "flex flex-col gap-3 border-t border-[#DEDAD3] pt-4";
  const value = "text-[20px] leading-[1.2] tracking-[-0.015em] text-[#2A2926] min-[810px]:text-[22px]";
  return (
    <section id="top" aria-labelledby="page-heading" className="w-full bg-[#F5F3EF] pt-[72px] min-[810px]:pt-[88px]">
      <ContextRow label="Contact" context={["Reply within a day", "Mon–Fri · 10–19 IST", "Open for projects"]} live={2} />

      <div className="editorial-gutter grid grid-cols-1 gap-8 pb-14 pt-16 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-20 min-[810px]:pt-28">
        <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
        <div className="flex flex-col gap-5 min-[810px]:col-span-8">
          <Reveal>
            <h1 id="page-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
              Tell us what you&rsquo;re making. A few lines is enough to start.
            </h1>
          </Reveal>
          <Reveal delay={0.06}>
            <p className="type-lead max-w-[46ch] text-[#6E6B64]">
              We reply within one working day, usually with questions — and the first call is always with both founders.
            </p>
          </Reveal>
        </div>
      </div>

      <div className="editorial-gutter grid grid-cols-1 gap-8 pb-4 min-[810px]:grid-cols-12 min-[810px]:gap-3">
        <p className="type-micro text-[#6E6B64] min-[810px]:col-span-4 min-[810px]:pt-4">(Three ways in)</p>
        <Reveal delay={0.12} className="grid grid-cols-1 gap-8 min-[810px]:col-span-8 min-[810px]:grid-cols-3 min-[810px]:gap-3">
          {/* Write */}
          <div className={cell}>
            <p className="type-micro text-[#8A867E]">Write to us</p>
            <a href={`mailto:${STUDIO_EMAIL}`} data-cursor-label="Write" className={`${value} w-fit`}>
              <RollingText>{STUDIO_EMAIL}</RollingText>
            </a>
            <button
              type="button"
              onClick={copy}
              className="type-small inline-flex min-h-[40px] w-fit cursor-pointer items-center gap-2 text-[#6E6B64] transition-colors hover:text-[#2A2926]"
            >
              {copied ? <Check className="h-3.5 w-3.5" strokeWidth={1.5} /> : <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />}
              {copied ? "Copied" : "Copy address"}
            </button>
            <span role="status" aria-live="polite" className="sr-only">
              {copied ? "Email address copied" : ""}
            </span>
          </div>

          {/* The studio right now */}
          <div className={cell}>
            <p className="type-micro text-[#8A867E]">In India now</p>
            <p className={`${value} tabular-nums`}>
              <StudioClock /> <span className="type-micro align-middle text-[#A9A59D]">IST</span>
            </p>
            <p className="type-small flex min-h-[40px] items-center gap-2.5 text-[#6E6B64]" aria-live="polite">
              <span aria-hidden="true" className="relative inline-flex h-1.5 w-1.5 shrink-0">
                {status.open ? <span className="absolute inset-0 animate-ping rounded-full bg-[#8E9A8B] opacity-60 motion-reduce:hidden" /> : null}
                <span className={`relative h-1.5 w-1.5 rounded-full ${status.open ? "bg-[#8E9A8B]" : "bg-[#A9A59D]"}`} />
              </span>
              {status.line}
            </p>
          </div>

          {/* The brief */}
          <div className={cell}>
            <p className="type-micro text-[#8A867E]">Send a brief</p>
            <a
              href="#brief"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("brief", reduced);
              }}
              className={`${value} group inline-flex w-fit items-center gap-2`}
            >
              <RollingText>Write a brief</RollingText>
              <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" strokeWidth={1.5} />
            </a>
            <p className="type-small flex min-h-[40px] items-center text-[#6E6B64]">Five questions, about two minutes.</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

/* The brief is kept on this device as it's typed, so leaving the page (or
   the tab closing) never loses it. Browser storage can be missing or blocked;
   the form works the same without it. */
const DRAFT_KEY = "wingman_brief_draft";
const loadDraft = (): Brief => {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return EMPTY;
    const d = JSON.parse(raw) as Partial<Brief>;
    return { ...EMPTY, ...d, needs: Array.isArray(d.needs) ? d.needs : [] };
  } catch {
    return EMPTY;
  }
};

export const ContactPage: React.FC = () => {
  const [b, setB] = useState<Brief>(loadDraft);
  useEffect(() => {
    try {
      if (answered(b) === 0 && !b.company) window.localStorage.removeItem(DRAFT_KEY);
      else window.localStorage.setItem(DRAFT_KEY, JSON.stringify(b));
    } catch {
      /* storage unavailable: nothing to do */
    }
  }, [b]);
  return (
    <main id="main-content" className="w-full">
      <ContactMasthead />
      <section id="brief" aria-label="Project brief and studio details" className="scroll-mt-16 pt-16 section-pb editorial-gutter w-full bg-[#F5F3EF] min-[810px]:pt-24">
        <div className="grid grid-cols-1 gap-16 border-t border-[#DEDAD3] pt-12 min-[1024px]:grid-cols-12 min-[1024px]:gap-3 min-[1024px]:pt-16">
          <div className="flex flex-col gap-20 min-[1024px]:col-span-7">
            <BriefForm b={b} setB={setB} />
            <div className="border-t border-[#DEDAD3] pt-12">
              <Details />
            </div>
          </div>
          <aside className="hidden min-[1024px]:col-span-4 min-[1024px]:col-start-9 min-[1024px]:block">
            <div className="sticky top-[96px]">
              <ErrorBoundary>
                <BriefPreview b={b} />
              </ErrorBoundary>
            </div>
          </aside>
        </div>
      </section>
      <ErrorBoundary>
        <Faq />
      </ErrorBoundary>
    </main>
  );
};

/* The email, drafting itself beside the form: every answer lands in the
   message as you give it, empty lines wait as placeholders, and the draft
   says when it's ready to send. Wide screens only — on a phone the form
   is the whole screen. */
const BriefPreview: React.FC<{ b: Brief }> = ({ b }) => {
  const reduced = useReducedMotion();
  const done = answered(b);
  const ready = done === 5;
  const rows: { k: string; label: string; value: string }[] = [
    { k: "name", label: "Name", value: b.name.trim() },
    { k: "email", label: "Email", value: b.email.trim() },
    { k: "company", label: "Company", value: b.company.trim() },
    { k: "needs", label: "Looking for", value: b.needs.join(", ") },
    { k: "budget", label: "Budget", value: b.budget },
    { k: "timeline", label: "Timeline", value: b.timeline },
  ];
  const C = 2 * Math.PI * 9;
  return (
    <div aria-hidden="true">
      <p className="type-micro pb-3 text-[#6E6B64]">(Your email, drafting)</p>
      <div className="border border-[#DEDAD3] bg-[#ECE9E3]">
        <div className="flex items-center justify-between border-b border-[#DEDAD3] px-4 py-3">
          <span className="type-micro text-[#2A2926]">New message</span>
          <span className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2 w-2 bg-[#DEDAD3]" />
            ))}
          </span>
        </div>
        <div className="flex flex-col border-b border-[#DEDAD3] px-4">
          <div className="type-small flex gap-3 border-b border-[#DEDAD3] py-2.5">
            <span className="w-14 shrink-0 text-[#A9A59D]">To</span>
            <span className="text-[#2A2926]">{STUDIO_EMAIL}</span>
          </div>
          <div className="type-small flex gap-3 py-2.5">
            <span className="w-14 shrink-0 text-[#A9A59D]">Subject</span>
            <span className="min-w-0 truncate text-[#2A2926]">
              Project brief — <Live value={b.name.trim()} placeholder="your name" reduced={reduced} />
            </span>
          </div>
        </div>
        <div className="flex min-h-[260px] flex-col gap-2 bg-[#F5F3EF] px-4 py-4">
          {rows.map((r) =>
            r.k === "company" && !r.value ? null : (
              <div key={r.k} className="type-small flex gap-3">
                <span className="w-20 shrink-0 text-[#A9A59D]">{r.label}</span>
                <span className="min-w-0 break-words text-[#2A2926]">
                  <Live value={r.value} reduced={reduced} />
                </span>
              </div>
            )
          )}
          <div className="type-small mt-3 min-h-[3.2em] whitespace-pre-line break-words text-[#2A2926]">
            {b.message.trim() ? (
              <>
                {b.message.trim()}
                {!reduced ? <span className="ml-0.5 inline-block h-[1em] w-px translate-y-[0.15em] animate-pulse bg-[#8E9A8B]" /> : null}
              </>
            ) : (
              <span className="flex flex-col gap-2 pt-1">
                <Skeleton w="92%" reduced={reduced} />
                <Skeleton w="76%" reduced={reduced} />
                <Skeleton w="54%" reduced={reduced} />
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <span className="flex items-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 22 22" className="-rotate-90">
              <circle cx="11" cy="11" r="9" fill="none" stroke="#DEDAD3" strokeWidth="2" />
              <motion.circle
                cx="11"
                cy="11"
                r="9"
                fill="none"
                stroke={ready ? "#8E9A8B" : "#2A2926"}
                strokeWidth="2"
                strokeDasharray={C}
                initial={false}
                animate={{ strokeDashoffset: C * (1 - done / 5) }}
                transition={{ duration: reduced ? 0 : 0.7, ease: EASE_EDITORIAL }}
              />
            </svg>
            <span className="type-micro text-[#6E6B64]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={ready ? "ready" : "draft"}
                  initial={reduced ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.3 }}
                  className="inline-block"
                >
                  {ready ? "Ready to send" : `Drafting · ${done} of 5`}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
          <span className={`type-micro inline-flex min-h-[28px] items-center px-3 transition-colors duration-500 ${ready ? "bg-[#2A2926] text-[#F5F3EF]" : "bg-[#DEDAD3] text-[#A9A59D]"}`}>
            Send
          </span>
        </div>
      </div>
    </div>
  );
};

/** A value that arrives with a soft focus-pull each time it changes. */
const Live: React.FC<{ value: string; placeholder?: string; reduced: boolean }> = ({ value, placeholder, reduced }) => (
  <AnimatePresence mode="popLayout" initial={false}>
    {value ? (
      <motion.span
        key={value}
        initial={reduced ? false : { opacity: 0, filter: "blur(4px)", y: 3 }}
        animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.12 } }}
        transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
        className="inline-block"
      >
        {value}
      </motion.span>
    ) : placeholder ? (
      <motion.span key="ph" initial={false} animate={{ opacity: 1 }} className="inline-block text-[#A9A59D]">
        {placeholder}
      </motion.span>
    ) : (
      <motion.span key="sk" initial={false} animate={{ opacity: 1 }} className="inline-block align-middle">
        <Skeleton w="96px" reduced={reduced} />
      </motion.span>
    )}
  </AnimatePresence>
);

const Skeleton: React.FC<{ w: string; reduced: boolean }> = ({ w, reduced }) => (
  <span className="relative block h-[7px] overflow-hidden bg-[#ECE9E3]" style={{ width: w }}>
    {!reduced ? (
      <motion.span
        className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#DEDAD3] to-transparent"
        initial={{ x: "-100%" }}
        animate={{ x: "220%" }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      />
    ) : null}
  </span>
);

const BriefForm: React.FC<{ b: Brief; setB: React.Dispatch<React.SetStateAction<Brief>> }> = ({ b, setB }) => {
  const reduced = useReducedMotion();
  const uid = useId();
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const errors = useMemo(() => {
    const e: Partial<Record<keyof Brief, string>> = {};
    if (!b.name.trim()) e.name = "Your name, so we know who to reply to.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim())) e.email = "An email address we can reply to.";
    if (b.needs.length === 0) e.needs = "Pick at least one — “Not sure yet” is fine.";
    if (b.message.trim().length < 10) e.message = "A sentence or two about the project.";
    return e;
  }, [b]);

  // Goal gradient: five parts, filled as you go.
  const done = answered(b);

  const set = <K extends keyof Brief>(k: K, v: Brief[K]) => setB((x) => ({ ...x, [k]: v }));
  const toggleNeed = (n: string) => set("needs", b.needs.includes(n) ? b.needs.filter((x) => x !== n) : [...b.needs, n]);

  const mailto = `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(
    `Project brief${b.company ? ` — ${b.company}` : b.name ? ` — ${b.name}` : ""}`
  )}&body=${encodeURIComponent(composeBody(b))}`;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    const first = Object.keys(errors)[0];
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    window.location.href = mailto;
    setSent(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(composeBody(b));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the email link still works */
    }
  };

  const err = (k: keyof Brief) => (tried ? errors[k] : undefined);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {sent ? (
        <motion.div
          key="sent"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
          className="flex flex-col gap-8"
          role="status"
        >
          <span className="inline-flex h-12 w-12 items-center justify-center bg-[#8E9A8B] text-[#0D0D0C]">
            <Check className="h-5 w-5" strokeWidth={1.5} />
          </span>
          <h2 className={`${TYPE.item} max-w-[24ch] text-[#2A2926]`}>Your brief is in a new email, ready to send.</h2>
          <p className="type-body max-w-[46ch] text-[#6E6B64]">
            If your email app didn&rsquo;t open, copy the brief and send it to {STUDIO_EMAIL}. Either way, we&rsquo;ll reply within one working day.
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <button type="button" onClick={copy} className="type-small inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[#2A2926]">
              {copied ? <Check className="h-4 w-4" strokeWidth={1.5} /> : <Copy className="h-4 w-4" strokeWidth={1.5} />}
              {copied ? "Copied" : "Copy the brief"}
            </button>
            <a href={mailto} className="type-small inline-flex min-h-[44px] items-center text-[#2A2926]">
              <RollingText>Open the email again →</RollingText>
            </a>
            <button type="button" onClick={() => setSent(false)} className="type-small inline-flex min-h-[44px] cursor-pointer items-center text-[#6E6B64] hover:text-[#2A2926]">
              Edit the brief
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          noValidate
          onSubmit={submit}
          initial={false}
          exit={{ opacity: 0 }}
          className="flex flex-col gap-14"
          aria-describedby={`${uid}-progress`}
        >
          {/* Progress */}
          <div className="flex flex-col gap-3" id={`${uid}-progress`}>
            <div className="flex items-baseline justify-between">
              <span className="type-micro text-[#6E6B64]">(Project brief)</span>
              <span className="type-micro tabular-nums text-[#2A2926]">
                {done} of 5 <span className="text-[#A9A59D]">answered</span>
              </span>
            </div>
            <div className="relative h-[2px] w-full overflow-hidden bg-[#DEDAD3]" aria-hidden="true">
              <motion.div
                className="absolute inset-0 origin-left bg-[#2A2926]"
                initial={false}
                animate={{ scaleX: done / 5 }}
                transition={{ duration: reduced ? 0 : 0.7, ease: EASE_EDITORIAL }}
              />
            </div>
          </div>

          <Step n={1} title="About you">
            <div className="grid grid-cols-1 gap-x-3 gap-y-8 min-[810px]:grid-cols-2">
              <Field id={`${uid}-name`} label="Your name" value={b.name} onChange={(v) => set("name", v)} error={err("name")} autoComplete="name" />
              <Field
                id={`${uid}-email`}
                label="Email"
                type="email"
                value={b.email}
                onChange={(v) => set("email", v)}
                error={err("email")}
                autoComplete="email"
              />
              <Field
                id={`${uid}-company`}
                label="Company"
                optional
                value={b.company}
                onChange={(v) => set("company", v)}
                autoComplete="organization"
                className="min-[810px]:col-span-2"
              />
            </div>
          </Step>

          <Step n={2} title="What do you need?" hint="Pick any that apply.">
            <Chips id={`${uid}-needs`} options={NEEDS} selected={b.needs} onToggle={toggleNeed} multi error={err("needs")} label="What do you need?" />
          </Step>

          <Step n={3} title="Budget" hint="A rough range helps us suggest the right scope.">
            <Chips options={BUDGETS} selected={b.budget ? [b.budget] : []} onToggle={(v) => set("budget", b.budget === v ? "" : v)} label="Budget" />
          </Step>

          <Step n={4} title="Timeline">
            <Chips
              options={TIMELINES}
              selected={b.timeline ? [b.timeline] : []}
              onToggle={(v) => set("timeline", b.timeline === v ? "" : v)}
              label="Timeline"
            />
          </Step>

          <Step n={5} title="Tell us about it">
            <Field
              id={`${uid}-message`}
              label="What are you making, and what would make it a success?"
              multiline
              value={b.message}
              onChange={(v) => set("message", v)}
              error={err("message")}
            />
          </Step>

          <div className="flex flex-col gap-4 border-t border-[#DEDAD3] pt-8">
            <button
              type="submit"
              data-cursor-label="Send"
              className="group/btn relative isolate inline-flex h-14 w-fit cursor-pointer items-center gap-3 overflow-hidden bg-[#1C1B19] px-8 type-micro uppercase tracking-[0.08em] text-[#F5F3EF] transition-colors duration-500 hover:text-[#0D0D0C] before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-[#8E9A8B] before:transition-transform before:duration-500 before:ease-[cubic-bezier(0.22,1,0.36,1)] hover:before:scale-y-100 min-[810px]:h-16 min-[810px]:px-10"
            >
              Write the email
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-500 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                strokeWidth={1.5}
              />
            </button>
            <p className="type-small max-w-[46ch] text-[#8A867E]">
              Opens your email app with the brief filled in — nothing is sent until you press send.
            </p>
            {answered(b) > 0 || b.company ? (
              <p className="type-small flex flex-wrap items-center gap-x-3 text-[#8A867E]">
                <span className="inline-flex items-center gap-2">
                  <Check className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  Draft saved on this device
                </span>
                <button
                  type="button"
                  onClick={() => setB(EMPTY)}
                  className="inline-flex min-h-[40px] cursor-pointer items-center text-[#6E6B64] underline decoration-[#DEDAD3] underline-offset-4 hover:text-[#2A2926] hover:decoration-[#2A2926]"
                >
                  Clear the form
                </button>
              </p>
            ) : null}
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
};

const Step: React.FC<{ n: number; title: string; hint?: string; children: React.ReactNode }> = ({ n, title, hint, children }) => (
  <Reveal>
    <fieldset className="flex flex-col gap-6">
      <legend className="flex w-full items-baseline gap-4 pb-6">
        <span className="type-micro tabular-nums text-[#A9A59D]">{pad2(n)}</span>
        <span className="flex flex-col gap-1">
          <span className={`${TYPE.item} text-[#2A2926]`}>{title}</span>
          {hint ? <span className="type-small text-[#8A867E]">{hint}</span> : null}
        </span>
      </legend>
      {children}
    </fieldset>
  </Reveal>
);

const Field: React.FC<{
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  optional?: boolean;
  multiline?: boolean;
  autoComplete?: string;
  className?: string;
}> = ({ id, label, value, onChange, error, type = "text", optional, multiline, autoComplete, className = "" }) => {
  const [focus, setFocus] = useState(false);
  const common = {
    id,
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
    onFocus: () => setFocus(true),
    onBlur: () => setFocus(false),
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    className:
      "w-full resize-none bg-transparent pb-3 pt-1 text-[20px] leading-[1.3] tracking-[-0.02em] text-[#2A2926] outline-none placeholder:text-[#C9C5BD] min-[810px]:text-[22px]",
  };
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="type-micro flex items-baseline justify-between text-[#6E6B64]">
        {label}
        {optional ? <span className="text-[#A9A59D]">Optional</span> : null}
      </label>
      {multiline ? <textarea rows={5} {...common} /> : <input type={type} autoComplete={autoComplete} {...common} />}
      {/* Underline: hairline at rest, draws dark from the left on focus, sage-free red-free error tone */}
      <div className="relative h-px w-full bg-[#DEDAD3]">
        <motion.div
          className={`absolute inset-0 origin-left ${error ? "bg-[#9A4B3C]" : "bg-[#2A2926]"}`}
          initial={false}
          animate={{ scaleX: focus || error ? 1 : 0 }}
          transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
        />
      </div>
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            id={`${id}-error`}
            className="type-small text-[#9A4B3C]"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
};

const Chips: React.FC<{
  id?: string;
  label: string;
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
  multi?: boolean;
  error?: string;
}> = ({ id, label, options, selected, onToggle, multi, error }) => (
  <div className="flex flex-col gap-3">
    <div role="group" aria-label={label} aria-describedby={error && id ? `${id}-error` : undefined} className="flex flex-wrap gap-2">
      {options.map((o, i) => {
        const on = selected.includes(o);
        return (
          <button
            key={o}
            id={i === 0 ? id : undefined}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(o)}
            className={`type-small inline-flex min-h-[44px] cursor-pointer items-center gap-2 border px-4 transition-colors duration-300 ${
              on ? "border-[#2A2926] bg-[#2A2926] text-[#F5F3EF]" : "border-[#DEDAD3] text-[#2A2926] hover:border-[#2A2926]"
            }`}
          >
            <span
              aria-hidden="true"
              className={`inline-block h-[6px] w-[6px] transition-colors duration-300 ${multi ? "" : "rounded-full"} ${
                on ? "bg-[#8E9A8B]" : "bg-[#DEDAD3]"
              }`}
            />
            {o}
          </button>
        );
      })}
    </div>
    {error ? (
      <p id={id ? `${id}-error` : undefined} className="type-small text-[#9A4B3C]">
        {error}
      </p>
    ) : null}
  </div>
);

/* The details column: address with a copy button, live studio status, next steps. */
const Details: React.FC = () => {
  const [open, setOpen] = useState(() => studioOpen());
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const t = window.setInterval(() => setOpen(studioOpen()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="grid grid-cols-1 gap-12 min-[810px]:grid-cols-2 min-[810px]:gap-x-6">
      <Reveal className="flex flex-col gap-3">
        <p className="type-micro text-[#6E6B64]">(Write to us)</p>
        <a href={`mailto:${STUDIO_EMAIL}`} className={`${TYPE.item} w-fit py-2.5 -my-2.5 text-[#2A2926]`}>
          <RollingText>{STUDIO_EMAIL}</RollingText>
        </a>
        <button type="button" onClick={copy} className="type-micro inline-flex min-h-[36px] w-fit cursor-pointer items-center gap-2 text-[#6E6B64] hover:text-[#2A2926]">
          {copied ? <Check className="h-3.5 w-3.5" strokeWidth={1.5} /> : <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />}
          <span aria-live="polite">{copied ? "Copied" : "Copy address"}</span>
        </button>
      </Reveal>

      <Reveal delay={0.05} className="flex flex-col gap-3 border-t border-[#DEDAD3] pt-6 min-[810px]:border-t-0 min-[810px]:pt-0">
        <p className="type-micro text-[#6E6B64]">(Studio)</p>
        <div className="flex items-center gap-2.5">
          <span className="relative inline-flex h-[6px] w-[6px]">
            <span className={`inline-block h-[6px] w-[6px] rounded-full ${open ? "bg-[#8E9A8B]" : "bg-[#A9A59D]"}`} />
          </span>
          <span className="type-small text-[#2A2926]">{open ? "In the studio now" : "Out of hours — we'll reply next working day"}</span>
        </div>
        <p className="type-small tabular-nums text-[#6E6B64]">
          India · <StudioClock withSeconds={false} /> IST · Mon–Fri, 10:00–19:00
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 pt-2">
          {SOCIAL_LINKS.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noreferrer" className="type-small inline-flex min-h-[36px] items-center text-[#2A2926]">
                <RollingText>{s.label}</RollingText>
              </a>
            </li>
          ))}
        </ul>
      </Reveal>

      <div className="flex flex-col gap-3 border-t border-[#DEDAD3] pt-6 min-[810px]:col-span-2">
        <Reveal>
          <p className="type-micro text-[#6E6B64]">(What happens next)</p>
        </Reveal>
        <Stagger step={0.08} className="flex flex-col">
          {NEXT_STEPS.map((s, i) => (
            <StaggerItem key={s.title} y={8} className="flex gap-4 border-b border-[#DEDAD3] py-4 last:border-b-0">
              <span className="type-micro tabular-nums text-[#A9A59D]">{pad2(i + 1)}</span>
              <span className="flex flex-col gap-1">
                <span className="type-body text-[#2A2926]">{s.title}</span>
                <span className="type-small text-[#6E6B64]">{s.text}</span>
              </span>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </div>
  );
};
