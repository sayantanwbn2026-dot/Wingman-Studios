import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Video } from "lucide-react";
import React, { useMemo, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/utils/cn";
import { useContent } from "../../cms/content";
import { EASE_EDITORIAL, Reveal } from "../../motion/primitives";
import { fill, paren } from "../../cms/text";

/* Book an intro call. The studio offers a few fixed times on each working
   day (studio time, from the CMS); the visitor sees them in their own time
   zone, grouped by their own calendar days, with the studio time beside
   each. Picking one writes the request email. */

type Parts = { y: number; m: number; d: number; h: number; mi: number };

function partsIn(date: Date, tz: string): Parts {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute };
}

/** The instant a wall-clock time in `tz` happens. */
function zonedToDate(y: number, m: number, d: number, h: number, mi: number, tz: string): Date {
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const p = partsIn(new Date(guess), tz);
  const offset = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi) - guess;
  return new Date(guess - offset);
}

type Slot = { at: Date; studio: string };

function upcomingSlots(tz: string, times: string[], days: number, now = new Date()): Slot[] {
  const today = partsIn(now, tz);
  const out: Slot[] = [];
  let working = 0;
  for (let k = 0; k < 40 && working < days; k++) {
    const day = new Date(Date.UTC(today.y, today.m - 1, today.d + k));
    const wd = day.getUTCDay();
    if (wd === 0 || wd === 6) continue;
    working++;
    for (const t of times) {
      const m = /^(\d{1,2}):(\d{2})$/.exec(t.trim());
      if (!m) continue;
      const at = zonedToDate(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), +m[1], +m[2], tz);
      // Leave at least two hours to see the request.
      if (at.getTime() > now.getTime() + 2 * 3600_000) out.push({ at, studio: `${m[1].padStart(2, "0")}:${m[2]}` });
    }
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime());
}

const localDayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export const IntroCall: React.FC = () => {
  const { contact, settings } = useContent();
  const C = contact.call;
  const reduced = useReducedMotion();
  const tz = settings.hours.timezone || "Asia/Kolkata";
  const tzLabel = settings.hours.timezoneLabel || tz;
  const mine = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " ");
    } catch {
      return "";
    }
  }, []);

  const slots = useMemo(() => upcomingSlots(tz, C.slots, Math.max(1, Number(C.days) || 10)), [tz, C.slots, C.days]);
  const days = useMemo(() => {
    const map = new Map<string, { date: Date; slots: Slot[] }>();
    for (const s of slots) {
      const k = localDayKey(s.at);
      if (!map.has(k)) map.set(k, { date: s.at, slots: [] });
      map.get(k)!.slots.push(s);
    }
    return [...map.values()];
  }, [slots]);

  const [dayIdx, setDayIdx] = useState(0);
  const [pick, setPick] = useState<Slot | null>(null);
  const day = days[Math.min(dayIdx, days.length - 1)];

  if (!C.show) return null;

  const fmtDay = new Intl.DateTimeFormat(undefined, { weekday: "short" });
  const fmtNum = new Intl.DateTimeFormat(undefined, { day: "numeric" });
  const fmtMon = new Intl.DateTimeFormat(undefined, { month: "short" });
  const fmtTime = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
  const fmtLong = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });

  const when = pick ? fmtLong.format(pick.at) : "";
  const studioWhen = pick ? `${pick.studio} ${tzLabel}` : "";
  const mailto = pick
    ? `mailto:${settings.email}?subject=${encodeURIComponent(fill(C.subject, { when }))}&body=${encodeURIComponent(
        fill(C.body, { when, studio: studioWhen })
      )}`
    : undefined;

  return (
    <div className="flex flex-col gap-8">
      <Reveal className="flex flex-col gap-3">
        <p className="type-micro text-[#6E6B64]">{paren(C.label)}</p>
        <h2 className="type-lead max-w-[30ch] text-[#2A2926]">
          {C.title} <span className="text-[#6E6B64]">{C.muted}</span>
        </h2>
        <p className="type-micro inline-flex items-center gap-2 pt-1 text-[#6E6B64]">
          <Video className="h-3.5 w-3.5" strokeWidth={1.5} />
          {C.durationLabel}
          {mine ? <span className="text-[#A9A59D]">·</span> : null}
          {mine ? <span>{mine}</span> : null}
        </p>
      </Reveal>

      {/* Days */}
      <div
        role="tablist"
        aria-label={C.pickLabel}
        className="-mx-[14px] flex snap-x gap-2 overflow-x-auto px-[14px] pb-1 [scrollbar-width:none] min-[810px]:mx-0 min-[810px]:flex-wrap min-[810px]:px-0 [&::-webkit-scrollbar]:hidden"
        data-lenis-prevent-touch=""
      >
        {days.map((d, i) => {
          const on = i === dayIdx;
          return (
            <button
              key={localDayKey(d.date)}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => {
                setDayIdx(i);
                setPick(null);
              }}
              className={`flex h-[78px] w-[64px] shrink-0 cursor-pointer snap-start flex-col items-center justify-center gap-0.5 border transition-colors duration-300 ${
                on ? "border-[#2A2926] bg-[#2A2926] text-[#F5F3EF]" : "border-[#DEDAD3] text-[#2A2926] hover:border-[#2A2926]"
              }`}
            >
              <span className={`type-micro ${on ? "text-[#F5F3EF]/70" : "text-[#6E6B64]"}`}>{fmtDay.format(d.date)}</span>
              <span className="text-[22px] font-light leading-none tabular-nums tracking-[-0.02em]">{fmtNum.format(d.date)}</span>
              <span className={`type-micro ${on ? "text-[#F5F3EF]/70" : "text-[#6E6B64]"}`}>{fmtMon.format(d.date)}</span>
            </button>
          );
        })}
      </div>

      {/* Times on that day */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={day ? localDayKey(day.date) : "none"}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
          className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-3"
          role="radiogroup"
          aria-label={C.pickLabel}
        >
          {day?.slots.length ? (
            day.slots.map((s) => {
              const on = pick?.at.getTime() === s.at.getTime();
              return (
                <button
                  key={s.at.toISOString()}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setPick(on ? null : s)}
                  className={`flex min-h-[64px] cursor-pointer flex-col items-start justify-center gap-0.5 border px-4 text-left transition-colors duration-300 ${
                    on ? "border-[#2A2926] bg-[#2A2926] text-[#F5F3EF]" : "border-[#DEDAD3] text-[#2A2926] hover:border-[#2A2926]"
                  }`}
                >
                  <span className="text-[17px] tabular-nums tracking-[-0.01em]">{fmtTime.format(s.at)}</span>
                  <span className={`type-micro tabular-nums ${on ? "text-[#F5F3EF]/70" : "text-[#6E6B64]"}`}>
                    {s.studio} {tzLabel}
                  </span>
                </button>
              );
            })
          ) : (
            <p className="type-small col-span-full text-[#6E6B64]">{C.noSlotsLabel}</p>
          )}
        </motion.div>
      </AnimatePresence>

      {/* The request */}
      <AnimatePresence initial={false}>
        {pick ? (
          <motion.div
            key="pick"
            initial={reduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-5 border-t border-[#DEDAD3] pt-6 min-[810px]:flex-row min-[810px]:items-end min-[810px]:justify-between">
              <div className="flex flex-col gap-1">
                <span className="type-micro text-[#6E6B64]">{C.yourTimeLabel}</span>
                <span className="text-[20px] leading-tight tracking-[-0.02em] text-[#2A2926]">{when}</span>
                <span className="type-micro tabular-nums text-[#6E6B64]">{studioWhen}</span>
              </div>
              <a href={mailto} className={cn(buttonVariants(), "w-full shrink-0 min-[810px]:w-auto")}>
                <span>{C.requestLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
};
