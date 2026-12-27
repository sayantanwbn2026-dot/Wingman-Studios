import type { Session } from "@supabase/supabase-js";
import { ArrowUpRight, LogOut, Menu as MenuIcon, Search as SearchIcon, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { CMS_ENABLED } from "../cms/config";
import type { DocKey } from "../cms/seed";
import { DOCS } from "./schema";
import { dropRecovery, recoveryItems, restoreRecovery, startBackup, useRecovery } from "./backup";
import { anyDirty, isDocDirty, isProjectDirty, loadAll, seedMissing, useStore } from "./store";
import { supabase } from "./supabase";
import { Button, ConfirmHost, FieldShell, TextInput, ToastHost, cx, errorText, timeAgo, toast } from "./ui";
import { loadAgency, useAgencySummary } from "./agency";
import { loadInvoices, useInvoiceSummary } from "./invoices";
import { Changes } from "./views/Changes";
import { ClientWork } from "./views/ClientWork";
import { Invoices } from "./views/Invoices";
import { Leads } from "./views/Leads";
import { Health, useHealth } from "./views/Health";
import { Replace } from "./views/Replace";
import { SearchPalette, openSearch } from "./views/Search";
import { Dashboard } from "./views/Dashboard";
import { DocEditor } from "./views/DocEditor";
import { Editors } from "./views/Editors";
import { Media } from "./views/Media";
import { ProjectEditor } from "./views/ProjectEditor";
import { Projects } from "./views/Projects";
import { go, useRoute } from "./views/router";

/* The CMS. Sign in → (first time only) become the first editor and load the
   site's content → edit. */
export const AdminApp: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [checked, setChecked] = useState(false);
  const [recovery, setRecovery] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecked(true);
    });
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
      setSession(s);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Never lose unsaved work to a closed tab.
  useEffect(() => {
    const onBefore = (e: BeforeUnloadEvent) => {
      if (anyDirty()) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBefore);
    return () => window.removeEventListener("beforeunload", onBefore);
  }, []);

  if (!CMS_ENABLED || !supabase) return <NotConfigured />;
  if (!checked) return <Splash text="Loading…" />;
  return (
    <>
      {recovery ? <NewPassword onDone={() => setRecovery(false)} /> : session ? <Gate session={session} /> : <Login />}
      <ToastHost />
      <ConfirmHost />
    </>
  );
};

const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex min-h-screen items-center justify-center bg-[#1C1B19] px-4 py-10">
    <div className="w-full max-w-[420px] border border-[#F5F3EF]/10 bg-[#F5F3EF] p-7 min-[640px]:p-9">
      <div className="mb-8 flex items-baseline justify-between">
        <span className="type-micro text-[#2A2926]">WINGMAN STUDIO®</span>
        <span className="type-micro text-[#6E6B64]">CMS</span>
      </div>
      {children}
    </div>
  </div>
);

const Splash: React.FC<{ text: string }> = ({ text }) => (
  <div className="flex min-h-screen items-center justify-center bg-[#F5F3EF]">
    <span className="type-micro flex items-center gap-2 text-[#6E6B64]">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#8E9A8B]" />
      {text}
    </span>
  </div>
);

const NotConfigured: React.FC = () => (
  <Frame>
    <h1 className="pb-3 text-[24px] leading-tight tracking-[-0.02em] text-[#2A2926]">Not connected yet</h1>
    <p className="type-body text-[#6E6B64]">
      The CMS needs the Supabase project's URL and publishable key (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, or src/cms/config.ts). Once they're set and the site is rebuilt, sign in here.
    </p>
  </Frame>
);

/* Repeated wrong passwords slow down: after 5 misses this browser waits 30s,
   doubling each time (up to 15 min). Supabase also rate-limits sign-ins per
   address on its side; this keeps a guessing script from even trying. */
const THROTTLE_KEY = "wingman_cms_signin";
type Throttle = { fails: number; until: number };
const readThrottle = (): Throttle => {
  try {
    const t = JSON.parse(localStorage.getItem(THROTTLE_KEY) || "{}") as Partial<Throttle>;
    return { fails: Number(t.fails) || 0, until: Number(t.until) || 0 };
  } catch {
    return { fails: 0, until: 0 };
  }
};
const writeThrottle = (t: Throttle) => {
  try {
    if (t.fails) localStorage.setItem(THROTTLE_KEY, JSON.stringify(t));
    else localStorage.removeItem(THROTTLE_KEY);
  } catch {
    /* private mode: Supabase's own limits still apply */
  }
};

const useNow = (active: boolean) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [active]);
  return now;
};

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"in" | "forgot">("in");
  const [sent, setSent] = useState(false);
  const [throttle, setThrottle] = useState<Throttle>(readThrottle);
  const [resetAt, setResetAt] = useState(0);
  const now = useNow(throttle.until > Date.now() || resetAt > Date.now());
  const waitS = Math.max(0, Math.ceil(((mode === "in" ? throttle.until : resetAt) - now) / 1000));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (waitS > 0) return;
    setBusy(true);
    setError(null);
    if (mode === "in") {
      const { error: err } = await supabase!.auth.signInWithPassword({ email: email.trim(), password });
      if (err) {
        const fails = throttle.fails + 1;
        const until = fails >= 5 ? Date.now() + Math.min(15 * 60_000, 30_000 * 2 ** (fails - 5)) : 0;
        const t = { fails, until };
        writeThrottle(t);
        setThrottle(t);
        setError(
          /rate limit|too many/i.test(err.message)
            ? "Too many attempts. Wait a few minutes, then try again."
            : /invalid/i.test(err.message)
            ? "That email and password don't match an account."
            : err.message
        );
      } else {
        writeThrottle({ fails: 0, until: 0 });
      }
    } else {
      const { error: err } = await supabase!.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/admin/` });
      setResetAt(Date.now() + 60_000);
      if (err) setError(/rate limit|too many/i.test(err.message) ? "Too many reset emails. Wait a while, then try again." : err.message);
      else setSent(true);
    }
    setBusy(false);
  };

  return (
    <Frame>
      <h1 className="pb-2 text-[26px] leading-tight tracking-[-0.025em] text-[#2A2926]">{mode === "in" ? "Sign in" : "Reset your password"}</h1>
      <p className="type-small pb-7 text-[#6E6B64]">
        {mode === "in" ? "Use the email and password of your editor account." : "We'll email you a link to set a new password."}
      </p>
      {sent ? (
        <p className="type-body text-[#2A2926]">If that address has an account, a reset link is on its way. Open it on this device.</p>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-5">
          <FieldShell label="Email" htmlFor="cms-email">
            <TextInput id="cms-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </FieldShell>
          {mode === "in" ? (
            <FieldShell label="Password" htmlFor="cms-password">
              <TextInput id="cms-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </FieldShell>
          ) : null}
          {error ? (
            <p role="alert" className="type-small text-[#9A4B3C]">
              {error}
            </p>
          ) : null}
          {waitS > 0 && mode === "in" ? (
            <p role="status" className="type-small text-[#6E6B64]">
              Too many wrong attempts. You can try again in {waitS}s.
            </p>
          ) : null}
          <Button type="submit" variant="primary" disabled={busy || waitS > 0} className="h-12">
            {busy ? "One moment…" : waitS > 0 ? `Wait ${waitS}s` : mode === "in" ? "Sign in" : "Send reset link"}
          </Button>
        </form>
      )}
      <button
        type="button"
        onClick={() => {
          setMode(mode === "in" ? "forgot" : "in");
          setSent(false);
          setError(null);
        }}
        className="type-small mt-5 inline-flex min-h-[40px] cursor-pointer items-center text-[#6E6B64] underline-offset-4 hover:text-[#2A2926] hover:underline"
      >
        {mode === "in" ? "Forgot your password?" : "Back to sign in"}
      </button>
    </Frame>
  );
};

const NewPassword: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <Frame>
      <h1 className="pb-6 text-[26px] leading-tight tracking-[-0.025em] text-[#2A2926]">Choose a new password</h1>
      <form
        className="flex flex-col gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          if (pw.length < 8) return setError("Use at least 8 characters.");
          setBusy(true);
          const { error: err } = await supabase!.auth.updateUser({ password: pw });
          setBusy(false);
          if (err) return setError(err.message);
          toast("Password changed");
          onDone();
        }}
      >
        <FieldShell label="New password" htmlFor="cms-new-pw">
          <TextInput id="cms-new-pw" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
        </FieldShell>
        {error ? <p className="type-small text-[#9A4B3C]">{error}</p> : null}
        <Button type="submit" variant="primary" disabled={busy} className="h-12">
          Save password
        </Button>
      </form>
    </Frame>
  );
};

/* After sign-in: check this account is an editor, then load. */
const Gate: React.FC<{ session: Session }> = ({ session }) => {
  const [state, setState] = useState<"checking" | "denied" | "ready" | "error">("checking");
  const [err, setErr] = useState("");
  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const { data: ok, error } = await supabase!.rpc("claim_cms_admin");
        if (error) throw error;
        if (!ok) {
          if (!off) setState("denied");
          return;
        }
        await loadAll();
        const s = await import("./store").then((m) => m.getState());
        const empty = Object.values(s.docs).every((d) => !d.exists) && !s.projects.length;
        if (empty) {
          const n = await seedMissing();
          toast(`Set up: the site's current content (${n} sections and its projects) is now in the CMS`);
        }
        if (!off) setState("ready");
      } catch (e) {
        if (!off) {
          setErr(errorText(e));
          setState("error");
        }
      }
    })();
    return () => {
      off = true;
    };
  }, [session.user.id]);

  if (state === "checking") return <Splash text="Opening the CMS…" />;
  if (state === "denied")
    return (
      <Frame>
        <h1 className="pb-3 text-[24px] leading-tight tracking-[-0.02em] text-[#2A2926]">No editor access</h1>
        <p className="type-body pb-6 text-[#6E6B64]">
          {session.user.email} can sign in, but isn't an editor. Ask an existing editor to add this address under “Editors & account”.
        </p>
        <Button onClick={() => supabase!.auth.signOut()}>Sign out</Button>
      </Frame>
    );
  if (state === "error")
    return (
      <Frame>
        <h1 className="pb-3 text-[24px] leading-tight tracking-[-0.02em] text-[#2A2926]">Couldn't open the CMS</h1>
        <p className="type-body pb-2 text-[#6E6B64]">The database answered with:</p>
        <p className="type-small pb-6 text-[#9A4B3C]">{err}</p>
        <p className="type-small pb-6 text-[#6E6B64]">If this is a new project, the CMS tables may not be set up yet (supabase/migrations).</p>
        <div className="flex gap-2">
          <Button variant="primary" onClick={() => window.location.reload()}>
            Try again
          </Button>
          <Button onClick={() => supabase!.auth.signOut()}>Sign out</Button>
        </div>
      </Frame>
    );
  return <Shell email={session.user.email ?? ""} />;
};

const ORDER: DocKey[][] = [
  ["home", "work", "servicesPage", "about", "contact", "privacy", "terms", "notFound"],
  ["services", "estimator", "testimonials", "faqs", "process", "clients", "stats", "archive", "projectFiles", "team"],
  ["settings", "navigation", "footer", "cta", "ui"],
];
/* The sidebar, in that order — and any document added later still appears,
   at the end of its group. */
const GROUP_NAMES = ["Pages", "Collections", "Site"] as const;
const GROUPS: DocKey[][] = ORDER.map((keys, i) => [
  ...keys.filter((k) => DOCS[k]),
  ...(Object.keys(DOCS) as DocKey[]).filter((k) => DOCS[k].group === GROUP_NAMES[i] && !ORDER.flat().includes(k)),
]);

const Shell: React.FC<{ email: string }> = ({ email }) => {
  const route = useRoute();
  const [navOpen, setNavOpen] = useState(false);
  const docs = useStore((s) => s.docs); // re-render the sidebar's unsaved dots
  const projects = useStore((s) => s.projects);
  useEffect(() => setNavOpen(false), [route]);
  // Keep a copy of every unsaved edit in this browser.
  useEffect(() => startBackup(email), [email]);
  // The back office loads in the background; the CMS never waits for it.
  useEffect(() => {
    const load = () => {
      loadAgency().catch(() => undefined);
      loadInvoices().catch(() => undefined);
    };
    load();
    const t = window.setInterval(load, 5 * 60_000);
    return () => window.clearInterval(t);
  }, []);
  const agency = useAgencySummary();
  const billing = useInvoiceSummary();
  const issues = useHealth();
  const errors = issues.filter((i) => i.level === "error").length;
  const unsaved = Object.keys(docs).filter(isDocDirty).length + projects.filter((p) => isProjectDirty(p.id)).length;

  const [, section, arg] = route.split("/");
  let view: React.ReactNode;
  if (section === "doc" && arg && arg in DOCS) view = <DocEditor key={arg} docKey={arg as DocKey} />;
  else if (section === "projects" && arg) view = <ProjectEditor key={arg} id={arg} />;
  else if (section === "projects") view = <Projects />;
  else if (section === "media") view = <Media />;
  else if (section === "editors") view = <Editors me={email} />;
  else if (section === "changes") view = <Changes />;
  else if (section === "replace") view = <Replace />;
  else if (section === "health") view = <Health />;
  else if (section === "leads") view = <Leads selected={arg} />;
  else if (section === "clients") view = <ClientWork selected={arg} />;
  else if (section === "invoices") view = <Invoices selected={arg} />;
  else view = <Dashboard me={email} />;

  const item = (to: string, label: string, dirty = false, badge?: { n: number; tone: "dark" | "alert" | "quiet" }) => {
    const active = route === to || (to !== "/" && route.startsWith(`${to}/`));
    return (
      <button
        key={to}
        type="button"
        onClick={() => go(to)}
        className={cx(
          "type-small flex w-full cursor-pointer items-center justify-between px-3 py-[7px] text-left transition-colors",
          active ? "bg-[#F5F3EF]/10 text-[#F5F3EF]" : "text-[#F5F3EF]/70 hover:bg-[#F5F3EF]/5 hover:text-[#F5F3EF]"
        )}
      >
        {label}
        {badge && badge.n ? (
          <span
            className={cx(
              "type-micro min-w-[20px] px-1.5 py-[1px] text-center tabular-nums",
              badge.tone === "alert" ? "bg-[#9A4B3C] text-[#F5F3EF]" : badge.tone === "dark" ? "bg-[#F5F3EF] text-[#1C1B19]" : "bg-[#F5F3EF]/15 text-[#F5F3EF]"
            )}
          >
            {badge.n}
          </span>
        ) : dirty ? (
          <span className="h-1.5 w-1.5 rounded-full bg-[#F5F3EF]" title="Unsaved changes" />
        ) : null}
      </button>
    );
  };

  const nav = (
    <nav aria-label="CMS" className="flex h-full flex-col overflow-y-auto bg-[#1C1B19] px-3 pb-6 pt-5 text-[#F5F3EF]">
      <div className="mb-6 flex items-center justify-between px-3">
        <button type="button" onClick={() => go("/")} className="type-micro cursor-pointer text-[#F5F3EF]">
          WINGMAN STUDIO®
        </button>
        <span className="type-micro text-[#F5F3EF]/60">CMS</span>
      </div>
      <button
        type="button"
        onClick={openSearch}
        className="type-small mb-3 flex w-full cursor-pointer items-center gap-2 border border-[#F5F3EF]/15 px-3 py-2 text-left text-[#F5F3EF]/70 transition-colors hover:border-[#F5F3EF]/40 hover:text-[#F5F3EF]"
      >
        <SearchIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
        Search everything
        <kbd className="type-micro ml-auto text-[#F5F3EF]/50">⌘K</kbd>
      </button>
      {item("/", "Overview")}
      {item("/changes", "Review changes", false, { n: unsaved, tone: "dark" })}
      {item("/projects", "Projects", projects.some((p) => isProjectDirty(p.id)))}
      {item("/media", "Media")}
      {item("/replace", "Find & replace")}
      {item("/health", "Health check", false, { n: errors || issues.length, tone: errors ? "alert" : "quiet" })}
      <div className="mt-5">
        <p className="type-micro px-3 pb-1.5 text-[#F5F3EF]/60">Back office</p>
        {item("/leads", "Leads", false, { n: agency.fresh.length + agency.due.length, tone: agency.due.length ? "alert" : "dark" })}
        {item("/clients", "Client work", false, { n: agency.active.length, tone: "quiet" })}
        {item("/invoices", "Invoices", false, { n: billing.late || billing.sent, tone: billing.late ? "alert" : "quiet" })}
      </div>
      {GROUPS.map((g, i) => (
        <div key={i} className="mt-5">
          <p className="type-micro px-3 pb-1.5 text-[#F5F3EF]/60">{DOCS[g[0]].group}</p>
          {g.map((k) => item(`/doc/${k}`, DOCS[k].title, isDocDirty(k)))}
        </div>
      ))}
      <div className="mt-auto pt-8">
        {item("/editors", "Editors & account")}
        <a href="/" target="_blank" rel="noreferrer" className="type-small flex items-center justify-between px-3 py-[7px] text-[#F5F3EF]/70 hover:text-[#F5F3EF]">
          View the site
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </a>
        <button
          type="button"
          onClick={async () => {
            if (anyDirty() && !window.confirm("You have unsaved changes. Sign out anyway?")) return;
            await supabase!.auth.signOut();
          }}
          className="type-small flex w-full cursor-pointer items-center justify-between px-3 py-[7px] text-[#F5F3EF]/70 hover:text-[#F5F3EF]"
        >
          Sign out
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex h-screen min-h-0 bg-[#F5F3EF] text-[#2A2926]">
      <aside className="hidden w-[232px] shrink-0 min-[900px]:block">{nav}</aside>
      {navOpen ? (
        <div className="fixed inset-0 z-50 flex min-[900px]:hidden">
          <div className="w-[260px]">{nav}</div>
          <button type="button" aria-label="Close menu" className="flex-1 bg-[#0D0D0C]/40" onClick={() => setNavOpen(false)} />
        </div>
      ) : null}
      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-[#DEDAD3] bg-[#1C1B19] px-4 py-2.5 text-[#F5F3EF] min-[900px]:hidden">
          <span className="type-micro">WINGMAN STUDIO® · CMS</span>
          <button type="button" onClick={() => setNavOpen((v) => !v)} className="flex h-9 w-9 cursor-pointer items-center justify-center" aria-label="Menu">
            {navOpen ? <X className="h-4 w-4" strokeWidth={1.5} /> : <MenuIcon className="h-4 w-4" strokeWidth={1.5} />}
          </button>
        </div>
        <RecoveryBanner />
        <div className="min-h-0 flex-1 overflow-y-auto">{view}</div>
      </main>
      <SearchPalette />
    </div>
  );
};

/* Drafts left in this browser by a closed tab or a crash: offer them back. */
const RecoveryBanner: React.FC = () => {
  const rec = useRecovery();
  const docs = useStore((s) => s.docs);
  const projects = useStore((s) => s.projects);
  if (!rec) return null;
  const items = recoveryItems(rec);
  if (!items.length) return null;
  const names = items.map((i) => (i.kind === "doc" ? DOCS[i.ref as DocKey]?.title ?? i.ref : projects.find((p) => p.id === i.ref)?.data.title ?? "a project"));
  const stale = items.some((i) => i.changedSince);
  void docs;
  return (
    <div role="status" className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[#2A2926] bg-[#ECE9E3] px-5 py-3 min-[1024px]:px-8">
      <p className="type-small min-w-0 flex-1 text-[#2A2926]">
        Unsaved changes from {timeAgo(new Date(rec.at).toISOString())} were kept in this browser: {names.join(", ")}.
        {stale ? " Some of these were saved by someone else since — check Review changes before publishing." : ""}
      </p>
      <div className="flex gap-2">
        <Button size="sm" variant="ghost" onClick={dropRecovery}>
          Throw away
        </Button>
        <Button
          size="sm"
          variant="primary"
          onClick={() => {
            const n = restoreRecovery();
            toast(`Brought back unsaved changes in ${n} place${n === 1 ? "" : "s"} — review and publish`);
            go("/changes");
          }}
        >
          Bring them back
        </Button>
      </div>
    </div>
  );
};
