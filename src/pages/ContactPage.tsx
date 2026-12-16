import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { Faq } from "../components/Faq";
import { ContextRow, TYPE, pad2 } from "../components/page/kit";
import { RollingText } from "../components/RollingText";
import { StudioClock } from "../components/StudioClock";
import { useContent } from "../cms/content";
import type { Docs } from "../cms/seed";
import { fill, paren } from "../cms/text";

type ContactDoc = Docs["contact"];
type FieldLabels = ContactDoc["preview"]["fields"];
import { useReducedMotion } from "../hooks/useStudioUtils";
import { EASE_EDITORIAL, Reveal, Stagger, StaggerItem } from "../motion/primitives";
import { BusinessCard } from "../components/contact/BusinessCard";
import { IntroCall } from "../components/contact/IntroCall";
import { sendLead } from "../utils/leads";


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

const composeBody = (b: Brief, L: FieldLabels) =>
  [
    `${L.name}: ${b.name}`,
    `${L.email}: ${b.email}`,
    b.company ? `${L.company}: ${b.company}` : null,
    `${L.needs}: ${b.needs.join(", ")}`,
    b.budget ? `${L.budget}: ${b.budget}` : null,
    b.timeline ? `${L.timeline}: ${b.timeline}` : null,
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
type Hours = { open: number; close: number; timezone: string };
function studioStatus(h: Hours, now: ContactDoc["now"]): { open: boolean; line: string } {
  let day = new Date().getDay();
  let hour = new Date().getHours();
  try {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: h.timezone || "Asia/Kolkata", weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    day = DAYS.indexOf(parts.find((p) => p.type === "weekday")?.value ?? "Mon");
    hour = Number(parts.find((p) => p.type === "hour")?.value ?? 12);
  } catch {
    /* fall back to the visitor's clock */
  }
  const weekday = day >= 1 && day <= 5;
  if (weekday && hour >= h.open && hour < h.close) return { open: true, line: now.open };
  if (weekday && hour < h.open) return { open: false, line: now.beforeHours };
  if (day === 5 || day === 6 || day === 0) return { open: false, line: now.weekend };
  return { open: false, line: now.night };
}

function useStudioStatus() {
  const { settings, contact } = useContent();
  const h = settings.hours;
  const compute = () => studioStatus({ open: Number(h.open), close: Number(h.close), timezone: h.timezone }, contact.now);
  const [, tick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => tick((n) => n + 1), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return compute();
}

/* Contact masthead, built like the About cover: the context row, the ask
   in lead type on the right two-thirds, then one quiet row of the three ways
   to reach us — the address (with copy), the studio right now (time in
   India, open or closed, when to expect a reply), and the brief below. */
const ContactMasthead: React.FC = () => {
  const status = useStudioStatus();
  const { contact: ct, settings, ui } = useContent();
  const STUDIO_EMAIL = settings.email;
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
      <ContextRow label="Contact" context={ct.context} live={settings.availability.show ? 0 : undefined} />

      <div className="editorial-gutter grid grid-cols-1 gap-8 pb-14 pt-16 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pb-20 min-[810px]:pt-28">
        <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
        <div className="flex flex-col gap-5 min-[810px]:col-span-8">
          <Reveal>
            <h1 id="page-heading" className="type-lead max-w-[46ch] text-[#2A2926]">
              {ct.title}
            </h1>
          </Reveal>
          <Reveal delay={0.06}>
            <p className="type-lead max-w-[46ch] text-[#6E6B64]">
              {ct.lead}
            </p>
          </Reveal>
        </div>
      </div>

      <div className="editorial-gutter grid grid-cols-1 gap-8 pb-4 min-[810px]:grid-cols-12 min-[810px]:gap-3">
        <div className="hidden min-[810px]:col-span-4 min-[810px]:block" />
        <Reveal delay={0.12} className="grid grid-cols-1 gap-8 min-[810px]:col-span-8 min-[810px]:grid-cols-2 min-[810px]:gap-3">
          {/* Write */}
          <div className={cell}>
            <p className="type-micro text-[#6E6B64]">{ct.write.label}</p>
            <a href={`mailto:${STUDIO_EMAIL}`} data-cursor-label={ui.cursor.write} className={`${value} -my-2.5 inline-flex min-h-[44px] w-fit items-center`}>
              <RollingText>{STUDIO_EMAIL}</RollingText>
            </a>
            <button
              type="button"
              onClick={copy}
              className="type-small inline-flex min-h-[40px] w-fit cursor-pointer items-center gap-2 text-[#6E6B64] transition-colors hover:text-[#2A2926]"
            >
              {copied ? <Check className="h-3.5 w-3.5" strokeWidth={1.5} /> : <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />}
              {copied ? ct.write.copied : ct.write.copy}
            </button>
            <span role="status" aria-live="polite" className="sr-only">
              {copied ? ct.write.copied : ""}
            </span>
          </div>

          {/* The studio right now */}
          <div className={cell}>
            <p className="type-micro text-[#6E6B64]">{ct.now.label}</p>
            <p className={`${value} tabular-nums`}>
              <StudioClock /> <span className="type-micro align-middle text-[#6E6B64]">{settings.hours.timezoneLabel}</span>
            </p>
            <p className="type-small flex min-h-[40px] items-center gap-2.5 text-[#6E6B64]" aria-live="polite">
              <span aria-hidden="true" className="relative inline-flex h-1.5 w-1.5 shrink-0">
                {status.open ? <span className="absolute inset-0 animate-ping rounded-full bg-[#8E9A8B] opacity-60 motion-reduce:hidden" /> : null}
                <span className={`relative h-1.5 w-1.5 rounded-full ${status.open ? "bg-[#8E9A8B]" : "bg-[#A9A59D]"}`} />
              </span>
              {status.line}
            </p>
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
      <CallAndCard />
      {useContent().contact.showFaq ? (
        <ErrorBoundary>
          <Faq />
        </ErrorBoundary>
      ) : null}
    </main>
  );
};

/* Two more ways in, side by side on wide screens: book a call, or take the
   studio's card. */
const CallAndCard: React.FC = () => {
  const { contact } = useContent();
  if (!contact.call.show && !contact.card.show) return null;
  return (
    <section id="call" aria-label={`${contact.call.label} · ${contact.card.label}`} className="section-pb editorial-gutter w-full scroll-mt-16 bg-[#F5F3EF]">
      <div className="grid grid-cols-1 gap-20 border-t border-[#DEDAD3] pt-12 min-[1024px]:grid-cols-12 min-[1024px]:gap-3 min-[1024px]:pt-16">
        {contact.call.show ? (
          <div className="min-[1024px]:col-span-7">
            <ErrorBoundary>
              <IntroCall />
            </ErrorBoundary>
          </div>
        ) : null}
        {contact.card.show ? (
          <div className="min-[1024px]:col-span-4 min-[1024px]:col-start-9">
            <ErrorBoundary>
              <BusinessCard />
            </ErrorBoundary>
          </div>
        ) : null}
      </div>
    </section>
  );
};

/* The email, drafting itself beside the form: every answer lands in the
   message as you give it, empty lines wait as placeholders, and the draft
   says when it's ready to send. Wide screens only — on a phone the form
   is the whole screen. */
const BriefPreview: React.FC<{ b: Brief }> = ({ b }) => {
  const reduced = useReducedMotion();
  const { contact, settings } = useContent();
  const P = contact.preview;
  const STUDIO_EMAIL = settings.email;
  const done = answered(b);
  const ready = done === 5;
  const rows: { k: string; label: string; value: string }[] = [
    { k: "name", label: P.fields.name, value: b.name.trim() },
    { k: "email", label: P.fields.email, value: b.email.trim() },
    { k: "company", label: P.fields.company, value: b.company.trim() },
    { k: "needs", label: P.fields.needs, value: b.needs.join(", ") },
    { k: "budget", label: P.fields.budget, value: b.budget },
    { k: "timeline", label: P.fields.timeline, value: b.timeline },
  ];
  const C = 2 * Math.PI * 9;
  return (
    <div aria-hidden="true">
      <p className="type-micro pb-3 text-[#52694F]">{paren(P.label)}</p>
      <div className="border border-[#DEDAD3] bg-[#ECE9E3]">
        <div className="flex items-center justify-between border-b border-[#DEDAD3] px-4 py-3">
          <span className="type-micro text-[#2A2926]">{P.window}</span>
          <span className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-2 w-2 bg-[#DEDAD3]" />
            ))}
          </span>
        </div>
        <div className="flex flex-col border-b border-[#DEDAD3] px-4">
          <div className="type-small flex gap-3 border-b border-[#DEDAD3] py-2.5">
            <span className="w-14 shrink-0 text-[#6E6B64]">{P.to}</span>
            <span className="text-[#2A2926]">{STUDIO_EMAIL}</span>
          </div>
          <div className="type-small flex gap-3 py-2.5">
            <span className="w-14 shrink-0 text-[#6E6B64]">{P.subject}</span>
            <span className="min-w-0 truncate text-[#2A2926]">
              {contact.form.subject} — <Live value={b.name.trim()} placeholder={P.subjectPlaceholder} reduced={reduced} />
            </span>
          </div>
        </div>
        <div className="flex min-h-[260px] flex-col gap-2 bg-[#F5F3EF] px-4 py-4">
          {rows.map((r) =>
            r.k === "company" && !r.value ? null : (
              <div key={r.k} className="type-small flex gap-3">
                <span className="w-20 shrink-0 text-[#6E6B64]">{r.label}</span>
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
                  {ready ? P.ready : `${P.drafting} · ${done} of 5`}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
          <span className={`type-micro inline-flex min-h-[28px] items-center px-3 transition-colors duration-500 ${ready ? "bg-[#2A2926] text-[#F5F3EF]" : "bg-[#DEDAD3] text-[#A9A59D]"}`}>
            {P.send}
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
  const { contact, settings, ui } = useContent();
  const F = contact.form;
  const STUDIO_EMAIL = settings.email;
  const uid = useId();
  const [tried, setTried] = useState(false);
  // "direct": the brief reached the studio. "mailto": it's in the visitor's
  // own email app, waiting to be sent (the fallback when sending failed).
  const [sent, setSent] = useState<null | "direct" | "mailto">(null);
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [copied, setCopied] = useState(false);
  // Spam guard: a field people never see, and the time the form was opened.
  const [hp, setHp] = useState("");
  const openedAt = useRef(Date.now());

  const errors = useMemo(() => {
    const e: Partial<Record<keyof Brief, string>> = {};
    if (!b.name.trim()) e.name = F.errors.name;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim())) e.email = F.errors.email;
    if (b.needs.length === 0) e.needs = F.errors.needs;
    if (b.message.trim().length < 10) e.message = F.errors.message;
    return e;
  }, [b, F]);

  // Goal gradient: five parts, filled as you go.
  const done = answered(b);

  const set = <K extends keyof Brief>(k: K, v: Brief[K]) => setB((x) => ({ ...x, [k]: v }));
  const toggleNeed = (n: string) => set("needs", b.needs.includes(n) ? b.needs.filter((x) => x !== n) : [...b.needs, n]);

  const mailto = `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(
    `${F.subject}${b.company ? ` — ${b.company}` : b.name ? ` — ${b.name}` : ""}`
  )}&body=${encodeURIComponent(composeBody(b, contact.preview.fields))}`;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setTried(true);
    const first = Object.keys(errors)[0];
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    if (sending) return;
    setSending(true);
    void sendLead(b, { website: hp, startedAt: openedAt.current }).then((r) => {
      setSending(false);
      if (r === "sent") {
        setSentTo(b.email.trim());
        setSent("direct");
        setB(EMPTY);
        return;
      }
      // Couldn't reach the studio: the visitor's email app takes it instead.
      window.location.href = mailto;
      setSent("mailto");
    });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(composeBody(b, contact.preview.fields));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the email link still works */
    }
  };

  const err = (k: keyof Brief) => (tried ? errors[k] : undefined);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {sent === "direct" ? (
        <motion.div
          key="sent-direct"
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
          <h2 className={`${TYPE.item} max-w-[24ch] text-[#2A2926]`}>{F.sentDirectTitle}</h2>
          <p className="type-body max-w-[46ch] text-[#6E6B64]">{fill(F.sentDirectText, { email: sentTo })}</p>
          <button
            type="button"
            onClick={() => {
              openedAt.current = Date.now();
              setSent(null);
            }}
            className="type-small inline-flex min-h-[44px] w-fit cursor-pointer items-center text-[#2A2926]"
          >
            <RollingText>{F.sendAnother}</RollingText>
          </button>
        </motion.div>
      ) : sent ? (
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
          <h2 className={`${TYPE.item} max-w-[24ch] text-[#2A2926]`}>{F.sentTitle}</h2>
          <p className="type-body max-w-[46ch] text-[#6E6B64]">
            {fill(F.sentText, { email: STUDIO_EMAIL })}
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <button type="button" onClick={copy} className="type-small inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[#2A2926]">
              {copied ? <Check className="h-4 w-4" strokeWidth={1.5} /> : <Copy className="h-4 w-4" strokeWidth={1.5} />}
              {copied ? F.copied : F.copyBrief}
            </button>
            <a href={mailto} className="type-small inline-flex min-h-[44px] items-center text-[#2A2926]">
              <RollingText>{F.openAgain}</RollingText>
            </a>
            <button type="button" onClick={() => setSent(null)} className="type-small inline-flex min-h-[44px] cursor-pointer items-center text-[#6E6B64] hover:text-[#2A2926]">
              {F.editBrief}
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
              <span className="type-micro text-[#52694F]">{paren(F.label)}</span>
              <span className="type-micro tabular-nums text-[#2A2926]">
                {done} of 5 <span className="text-[#6E6B64]">{F.answered}</span>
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

          <Step n={1} title={F.step1}>
            <div className="grid grid-cols-1 gap-x-3 gap-y-8 min-[810px]:grid-cols-2">
              <Field id={`${uid}-name`} label={F.nameLabel} value={b.name} onChange={(v) => set("name", v)} error={err("name")} autoComplete="name" />
              <Field
                id={`${uid}-email`}
                label={F.emailLabel}
                type="email"
                value={b.email}
                onChange={(v) => set("email", v)}
                error={err("email")}
                autoComplete="email"
              />
              <Field
                id={`${uid}-company`}
                label={F.companyLabel}
                optional
                value={b.company}
                onChange={(v) => set("company", v)}
                autoComplete="organization"
                className="min-[810px]:col-span-2"
              />
            </div>
          </Step>

          <Step n={2} title={F.step2} hint={F.step2Hint}>
            <Chips id={`${uid}-needs`} options={F.needs} selected={b.needs} onToggle={toggleNeed} multi error={err("needs")} label={F.step2} />
          </Step>

          <Step n={3} title={F.step3} hint={F.step3Hint}>
            <Chips options={F.budgets} selected={b.budget ? [b.budget] : []} onToggle={(v) => set("budget", b.budget === v ? "" : v)} label={F.step3} />
          </Step>

          <Step n={4} title={F.step4}>
            <Chips
              options={F.timelines}
              selected={b.timeline ? [b.timeline] : []}
              onToggle={(v) => set("timeline", b.timeline === v ? "" : v)}
              label={F.step4}
            />
          </Step>

          <Step n={5} title={F.step5}>
            <Field
              id={`${uid}-message`}
              label={F.messageLabel}
              multiline
              value={b.message}
              onChange={(v) => set("message", v)}
              error={err("message")}
            />
          </Step>

          <div className="flex flex-col gap-4 border-t border-[#DEDAD3] pt-8">
            {/* People never see this field; bots fill it in. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
              </label>
            </div>
            <button
              type="submit"
              disabled={sending}
              aria-busy={sending}
              data-cursor-label={ui.cursor.send}
              className="group/btn relative isolate inline-flex h-14 w-fit cursor-pointer items-center gap-3 overflow-hidden bg-[#1C1B19] px-8 type-micro uppercase tracking-[0.08em] text-[#F5F3EF] transition-colors duration-500 hover:text-[#0D0D0C] before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-[#8E9A8B] before:transition-transform before:duration-500 before:ease-[cubic-bezier(0.22,1,0.36,1)] hover:before:scale-y-100 min-[810px]:h-16 min-[810px]:px-10"
            >
              {sending ? F.sending : F.send}
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-500 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                strokeWidth={1.5}
              />
            </button>
            <p className="type-small max-w-[46ch] text-[#6E6B64]">
              {F.sendNote}
            </p>
            {answered(b) > 0 || b.company ? (
              <p className="type-small flex flex-wrap items-center gap-x-3 text-[#6E6B64]">
                <span className="inline-flex items-center gap-2">
                  <Check className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  {F.draftSaved}
                </span>
                <button
                  type="button"
                  onClick={() => setB(EMPTY)}
                  className="inline-flex min-h-[40px] cursor-pointer items-center text-[#6E6B64] underline decoration-[#DEDAD3] underline-offset-4 hover:text-[#2A2926] hover:decoration-[#2A2926]"
                >
                  {F.clear}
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
          {hint ? <span className="type-small text-[#6E6B64]">{hint}</span> : null}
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
  const optionalLabel = useContent().contact.form.optional;
  const common = {
    id,
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
    onFocus: () => setFocus(true),
    onBlur: () => setFocus(false),
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    className:
      "w-full resize-none bg-transparent pb-3 pt-1 text-[20px] leading-[1.3] tracking-[-0.02em] text-[#2A2926] outline-none placeholder:text-[#A9A59D] min-[810px]:text-[22px]",
  };
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="type-micro flex items-baseline justify-between text-[#6E6B64]">
        {label}
        {optional ? <span className="text-[#6E6B64]">{optionalLabel}</span> : null}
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
}> = ({ id, label, options, selected, onToggle, multi, error }) => {
  return (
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
};

/* Under the form: what happens after you send. (The address and the
   studio's hours live in the masthead; social links in the footer.) */
const Details: React.FC = () => {
  const { contact } = useContent();
  return (
  <div className="grid grid-cols-1 gap-12">
    <div className="flex flex-col gap-3">
      <Reveal>
        <p className="type-micro text-[#52694F]">{paren(contact.next.label)}</p>
      </Reveal>
      <Stagger step={0.08} className="flex flex-col">
        {contact.next.items.map((s, i) => (
          <StaggerItem key={i + s.title} y={8} className="flex gap-4 border-b border-[#DEDAD3] py-4 last:border-b-0">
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
