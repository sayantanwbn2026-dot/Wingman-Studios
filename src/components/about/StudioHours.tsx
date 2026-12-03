import { motion, useInView } from "framer-motion";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { STUDIO_HOURS } from "../../data/aboutData";
import { useReducedMotion } from "../../hooks/useStudioUtils";
import { EASE_EDITORIAL, Reveal } from "../../motion/primitives";
import { StudioClock } from "../StudioClock";

const DAY = 1440;
const IST = STUDIO_HOURS.utcOffsetMinutes;
const OPEN = STUDIO_HOURS.open * 60;
const CLOSE = STUDIO_HOURS.close * 60;
// A visitor's working day, for the overlap: 09:00–18:00 their time.
const YOU_OPEN = 9 * 60;
const YOU_CLOSE = 18 * 60;

type Seg = [number, number];
const mod = (n: number) => ((n % DAY) + DAY) % DAY;
const fmt = (m: number) => {
  const v = mod(Math.round(m));
  return `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
};
const dur = (m: number) => {
  const h = Math.floor(m / 60);
  const mm = Math.round(m % 60);
  return h && mm ? `${h} h ${mm} min` : h ? `${h} h` : `${mm} min`;
};

/* A band that may wrap past midnight, as one or two segments inside 0..DAY. */
const band = (start: number, length: number): Seg[] => {
  const s = mod(start);
  const e = s + length;
  return e <= DAY ? [[s, e]] : [[s, DAY], [0, e - DAY]];
};
const intersect = (a: Seg[], b: Seg[]): Seg[] =>
  a.flatMap(([a0, a1]) =>
    b.flatMap(([b0, b1]) => {
      const s = Math.max(a0, b0);
      const e = Math.min(a1, b1);
      return e > s ? ([[s, e]] as Seg[]) : [];
    })
  );

function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

/* Open or closed, and for how long — worked out in IST, weekends included. */
function studioStatus(now: number) {
  const ist = new Date(now + IST * 60000);
  const day = ist.getUTCDay();
  const mins = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  const weekday = day >= 1 && day <= 5;
  if (weekday && mins >= OPEN && mins < CLOSE) return { open: true, minutes: CLOSE - mins };
  let wait = 0;
  let d = day;
  let m = mins;
  // Walk forward to the next weekday opening.
  for (let i = 0; i < 8; i++) {
    const isWeekday = d >= 1 && d <= 5;
    if (isWeekday && m < OPEN) return { open: false, minutes: wait + (OPEN - m) };
    wait += DAY - m;
    m = 0;
    d = (d + 1) % 7;
  }
  return { open: false, minutes: wait };
}

/* Declared outside the section so a re-render (the scrub line moves on every
   pointer move) never remounts the bars and replays their draw-in. */
const Band: React.FC<{ segs: Seg[]; className: string; delay?: number; reducedMotion: boolean }> = ({
  segs,
  className,
  delay = 0,
  reducedMotion,
}) => (
  <>
    {segs.map(([s, e]) => (
      <motion.span
        key={`${s}-${e}`}
        className={`absolute inset-y-0 origin-left ${className}`}
        style={{ left: `${(s / DAY) * 100}%`, width: `${((e - s) / DAY) * 100}%` }}
        initial={reducedMotion ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, delay, ease: EASE_EDITORIAL }}
      />
    ))}
  </>
);

/* Hours: the practical side of being in India. The visitor's own time zone
   is read from their browser, so the overlap is worked out for them rather
   than left as homework. The track can be read in either clock, and hovering
   it shows the time on both sides of the call. */
export const StudioHours: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const now = useNow(30000);
  const [mode, setMode] = useState<"you" | "india">("you");
  const [scrub, setScrub] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  // The live pulse only runs while the section is on screen.
  const onScreen = useInView(sectionRef);

  const you = useMemo(() => {
    const offset = -new Date(now).getTimezoneOffset();
    let zone = "your time";
    try {
      zone = Intl.DateTimeFormat().resolvedOptions().timeZone || zone;
    } catch {
      /* keep the fallback */
    }
    const city = zone.includes("/") ? zone.split("/").pop()!.replace(/_/g, " ") : zone;
    return { offset, city };
  }, [now]);

  const sameClock = you.offset === IST;
  // Minutes to add to an IST time to get the visitor's time.
  const delta = you.offset - IST;
  const toMode = (istMinutes: number) => (mode === "india" ? istMinutes : istMinutes + delta);
  const fromYou = (youMinutes: number) => (mode === "india" ? youMinutes - delta : youMinutes);

  const studio = band(toMode(OPEN), CLOSE - OPEN);
  const yours = band(fromYou(YOU_OPEN), YOU_CLOSE - YOU_OPEN);
  const overlap = intersect(studio, yours);
  const overlapMins = overlap.reduce((n, [s, e]) => n + (e - s), 0);
  // The best window, always told in the visitor's own time.
  const longest = [...overlap].sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0];
  const window_ = longest
    ? mode === "india"
      ? [longest[0] + delta, longest[1] + delta]
      : longest
    : null;

  const istNow = mod(Math.floor((now / 60000) % DAY) + IST);
  const needle = mod(toMode(istNow));
  const status = studioStatus(now);

  const pct = (m: number) => `${(m / DAY) * 100}%`;

  const onScrub = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = trackRef.current?.getBoundingClientRect();
    if (!r) return;
    const m = ((e.clientX - r.left) / r.width) * DAY;
    setScrub(Math.max(0, Math.min(DAY - 1, m)));
  };
  const scrubIst = scrub === null ? null : mode === "india" ? scrub : scrub - delta;
  const scrubYou = scrubIst === null ? null : scrubIst + delta;

  return (
    <section ref={sectionRef} id="hours" aria-labelledby="hours-heading" className="section-py w-full bg-[#1C1B19] text-[#F5F3EF]">
      <div className="editorial-gutter grid grid-cols-1 gap-12 min-[810px]:grid-cols-12 min-[810px]:gap-3">
        {/* Status + clock */}
        <Reveal className="flex flex-col gap-10 min-[810px]:col-span-4">
          <p className="type-micro text-[#F5F3EF]/60">(04) Hours</p>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5" role="status">
              <span className="relative inline-flex h-[7px] w-[7px]">
                {status.open && onScreen && !reducedMotion ? (
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#8E9A8B] opacity-60" />
                ) : null}
                <span
                  className="relative inline-block h-[7px] w-[7px] rounded-full"
                  style={{ background: status.open ? "#8E9A8B" : "rgba(245,243,239,.3)" }}
                />
              </span>
              <span className="type-micro">
                {status.open ? `Open now · closes in ${dur(status.minutes)}` : `Closed · opens in ${dur(status.minutes)}`}
              </span>
            </div>
            <StudioClock className="block text-[clamp(64px,8vw,128px)] font-light leading-[0.85] tracking-[-0.06em] tabular-nums" />
            <p className="type-micro text-[#F5F3EF]/50">India · IST · UTC+5:30</p>
          </div>
        </Reveal>

        <div className="flex flex-col gap-10 min-[810px]:col-span-8">
          <Reveal delay={0.06}>
            <h2 id="hours-heading" className="type-lead max-w-[46ch]">
              Based in India, working on your clock too.{" "}
              <span className="text-[#F5F3EF]/50">
                {sameClock
                  ? "You're on India time already — the whole day is shared."
                  : `Here's where our day meets yours in ${you.city}.`}
              </span>
            </h2>
          </Reveal>

          {/* Clock toggle */}
          <Reveal delay={0.1}>
            <div role="group" aria-label="Show the day in" className="flex flex-wrap gap-2">
              {(
                [
                  ["you", `Your time · ${you.city}`],
                  ["india", "India time"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={mode === key}
                  onClick={() => setMode(key)}
                  className={`type-micro inline-flex min-h-[40px] cursor-pointer items-center border px-3.5 transition-colors duration-300 ${
                    mode === key
                      ? "border-[#F5F3EF] bg-[#F5F3EF] text-[#1C1B19]"
                      : "border-[#F5F3EF]/25 text-[#F5F3EF] hover:border-[#F5F3EF]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </Reveal>

          {/* The day track */}
          <Reveal delay={0.14}>
            <div
              ref={trackRef}
              onPointerMove={onScrub}
              onPointerLeave={() => setScrub(null)}
              aria-hidden="true"
              className="relative flex cursor-crosshair select-none flex-col gap-3 pb-6 pt-14"
            >
              {[
                ["Studio", studio, "bg-[#F5F3EF]", 0],
                ["You", yours, "border border-[#F5F3EF]/45", 0.1],
                ["Overlap", overlap, "bg-[#8E9A8B]", 0.3],
              ].map(([label, segs, cls, delay]) => (
                <div key={label as string} className="grid grid-cols-[64px_1fr] items-center gap-3">
                  <span className="type-micro text-[#F5F3EF]/55">{label as string}</span>
                  <div className="relative h-7 bg-[#F5F3EF]/[0.06]">
                    <Band segs={segs as Seg[]} className={cls as string} delay={delay as number} reducedMotion={reducedMotion} />
                  </div>
                </div>
              ))}

              {/* Hour scale */}
              <div className="grid grid-cols-[64px_1fr] gap-3">
                <span />
                <div className="relative h-4">
                  {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => (
                    <span
                      key={h}
                      className="type-micro absolute top-0 -translate-x-1/2 tabular-nums text-[#F5F3EF]/40 first:translate-x-0 last:-translate-x-full"
                      style={{ left: pct(h * 60) }}
                    >
                      {String(h % 24).padStart(2, "0")}
                    </span>
                  ))}
                </div>
              </div>

              {/* Now needle + scrub line live over the bars only */}
              <div className="pointer-events-none absolute right-0" style={{ top: 56, height: 108, left: 76 }}>
                <span className="absolute inset-y-0 w-px bg-[#F5F3EF]" style={{ left: pct(needle) }}>
                  <span className="type-micro absolute -top-5 -translate-x-1/2 whitespace-nowrap text-[#F5F3EF]">Now</span>
                </span>
                {scrub !== null && scrubIst !== null && scrubYou !== null ? (
                  <span className="absolute inset-y-0 w-px bg-[#8E9A8B]" style={{ left: pct(scrub) }}>
                    <span className="type-micro absolute -top-11 -translate-x-1/2 whitespace-nowrap bg-[#F5F3EF] px-2 py-1 tabular-nums text-[#1C1B19]">
                      {sameClock ? fmt(scrubIst) : `${fmt(scrubYou)} you · ${fmt(scrubIst)} India`}
                    </span>
                  </span>
                ) : null}
              </div>
            </div>
          </Reveal>

          {/* Summary, for everyone (and screen readers) */}
          <div className="grid grid-cols-1 border-t border-[#F5F3EF]/12 min-[810px]:grid-cols-3">
            {[
              ["Shared hours", overlapMins ? dur(overlapMins) : "None on weekdays"],
              [
                "Best window, your time",
                window_ ? `${fmt(window_[0])}–${fmt(window_[1])}` : "We'll find a time",
              ],
              ["Studio hours", "Mon–Fri · 10:00–19:00 IST"],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex flex-col gap-2 border-b border-[#F5F3EF]/12 py-5 min-[810px]:border-b-0 min-[810px]:pr-4 min-[810px]:[&:not(:first-child)]:border-l min-[810px]:[&:not(:first-child)]:pl-4"
              >
                <span className="type-micro text-[#F5F3EF]/50">{k}</span>
                <span className="text-[22px] leading-[1.15] tracking-[-0.02em] tabular-nums">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
