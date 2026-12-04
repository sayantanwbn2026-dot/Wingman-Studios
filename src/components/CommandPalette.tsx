import { ArrowRight, ArrowUpRight, Calculator, CalendarClock, Copy, Mail } from "lucide-react";
import React, { useEffect, useState, useSyncExternalStore } from "react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useContent } from "../cms/content";
import { isExternal, safeHref, splitHref } from "../cms/text";
import { navigate, warmRoute } from "../router";

/* Search, ⌘K / Ctrl K anywhere (or "Search" in the header and menu): every
   page, project and service by name, plus the things people come to do —
   start a project, price one, book a call, copy the email. All of it is read
   from the CMS, so new projects turn up here on their own. */

let isOpen = false;
const listeners = new Set<() => void>();
const setOpen = (v: boolean) => {
  isOpen = v;
  listeners.forEach((l) => l());
};
export const openSearch = () => setOpen(true);
const useOpen = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => isOpen,
    () => false
  );

/** "⌘K" on Apple keyboards, "Ctrl K" elsewhere. */
export const searchShortcut = () =>
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent) ? "⌘K" : "Ctrl K";

const Row: React.FC<{ index?: string; label: string; meta?: string; icon?: React.ReactNode }> = ({ index, label, meta, icon }) => (
  <>
    <span className="type-micro w-7 shrink-0 tabular-nums opacity-50">{index}</span>
    {icon}
    <span className="min-w-0 flex-1 truncate">{label}</span>
    {meta ? <span className="type-micro hidden shrink-0 opacity-60 min-[560px]:inline">{meta}</span> : null}
    <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-data-[selected=true]/ci:opacity-100" strokeWidth={1.5} />
  </>
);

export const CommandPalette: React.FC = () => {
  const open = useOpen();
  const { ui, navigation, projects, services, settings, estimator, contact } = useContent();
  const C = ui.command;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!C.show) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!isOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [C.show]);

  // The page holds still behind the palette.
  useEffect(() => {
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
  }, [open]);

  if (!C.show) return null;

  const go = (href: string) => {
    const h = safeHref(href);
    setOpen(false);
    if (h === "#") return;
    if (isExternal(h)) {
      window.location.href = h;
      return;
    }
    const { page, targetId } = splitHref(h);
    // After the dialog has let go of focus and scrolling.
    window.setTimeout(() => navigate(page, targetId), 60);
  };

  const copyEmail = () => {
    const done = () => {
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 900);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(settings.email).then(done, done);
    else done();
  };

  const icon = "h-4 w-4 shrink-0 opacity-70";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent aria-describedby="search-help">
        <DialogTitle className="sr-only">{C.label}</DialogTitle>
        <DialogDescription id="search-help" className="sr-only">
          {C.footer}
        </DialogDescription>
        <Command loop>
          <CommandInput placeholder={C.placeholder} />
          <CommandList>
            <CommandEmpty>{C.empty}</CommandEmpty>

            <CommandGroup heading={C.actionsGroup}>
              <CommandItem value={`action ${C.startProject}`} onSelect={() => go("/contact#brief")}>
                <Row icon={<Mail className={icon} strokeWidth={1.5} />} label={C.startProject} />
              </CommandItem>
              {estimator.show ? (
                <CommandItem value={`action ${C.estimate} price cost budget quote`} onSelect={() => go("/services#estimate")}>
                  <Row icon={<Calculator className={icon} strokeWidth={1.5} />} label={C.estimate} />
                </CommandItem>
              ) : null}
              {contact.call.show ? (
                <CommandItem value={`action ${C.bookCall} meeting call time`} onSelect={() => go("/contact#call")}>
                  <Row icon={<CalendarClock className={icon} strokeWidth={1.5} />} label={C.bookCall} />
                </CommandItem>
              ) : null}
              <CommandItem value={`action ${C.copyEmail} ${settings.email}`} onSelect={copyEmail}>
                <Row icon={<Copy className={icon} strokeWidth={1.5} />} label={copied ? C.copied : C.copyEmail} meta={settings.email} />
              </CommandItem>
            </CommandGroup>

            <CommandGroup heading={C.pagesGroup}>
              {navigation.items.map((n) => (
                <CommandItem
                  key={n.href + n.label}
                  value={`page ${n.label} ${n.href}`}
                  onSelect={() => go(n.href)}
                  onMouseEnter={() => !isExternal(n.href) && warmRoute(splitHref(n.href).page)}
                >
                  <Row index={n.number} label={n.label} />
                </CommandItem>
              ))}
            </CommandGroup>

            {projects.length ? (
              <CommandGroup heading={C.projectsGroup}>
                {projects.map((p, i) => (
                  <CommandItem
                    key={p.slug}
                    value={`project ${p.title} ${p.client} ${p.discipline} ${p.year}`}
                    onSelect={() => go(`/work/${p.slug}`)}
                    onMouseEnter={() => warmRoute(`/work/${p.slug}`)}
                  >
                    <Row index={String(i + 1).padStart(2, "0")} label={p.title} meta={`${p.discipline} · ${p.year}`} />
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : null}

            {services.items.length ? (
              <CommandGroup heading={C.servicesGroup}>
                {services.items.map((s) => (
                  <CommandItem
                    key={s.number + s.title}
                    value={`service ${s.title} ${s.disciplines}`}
                    onSelect={() => go(`/services#service-${s.number}`)}
                  >
                    <Row index={s.number} label={s.title} meta={s.disciplines.split(" / ").slice(0, 2).join(" · ")} />
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : null}
          </CommandList>
          <div className="type-micro flex items-center justify-between gap-4 border-t border-[#F5F3EF]/12 px-5 py-3 text-[#F5F3EF]/55">
            <span className="hidden min-[560px]:inline">{C.footer}</span>
            <span className="inline-flex items-center gap-1.5">
              {settings.wordmarkSmall}
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
};
