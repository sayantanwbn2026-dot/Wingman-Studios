import { AnimatePresence, animate, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useContent } from "../cms/content";
import { fill, pad2 } from "../cms/text";
import { EASE_EDITORIAL, Reveal } from "../motion/primitives";
import { navigate } from "../router";
import { updateBriefDraft } from "../utils/briefDraft";
import { SectionHead } from "./page/kit";

/* "Price a project": the studio's rough-quote conversation, made a toy.
   Pick services, a size, a pace and add-ons; an estimate slip prints itself
   line by line beside the controls, and "Send this as a brief" carries the
   lot into the contact form. Every price and label comes from the CMS
   (Collections → Project estimator). */

const round500 = (n: number) => Math.round(n / 500) * 500;

function money(n: number, cur: string) {
  if (n < 1000) return `${cur}${Math.round(n)}`;
  const k = n / 1000;
  return `${cur}${Number.isInteger(k) ? k : k.toFixed(1)}k`;
}

/** A number that rolls to its new value instead of jumping. */
const Rolling: React.FC<{ value: number; format: (n: number) => string; className?: string }> = ({ value, format, className }) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const prev = useRef(value);
  const reduced = useReducedMotion();
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduced) {
      node.textContent = format(value);
      prev.current = value;
      return;
    }
    const c = animate(prev.current, value, {
      duration: 0.7,
      ease: EASE_EDITORIAL,
      onUpdate: (v) => {
        node.textContent = format(v);
      },
    });
    prev.current = value;
    return () => c.stop();
  }, [value, format, reduced]);
  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
};

const lineAnim = (reduced: boolean | null) =>
  reduced
    ? {}
    : {
        initial: { opacity: 0, height: 0, y: -6 },
        animate: { opacity: 1, height: "auto", y: 0 },
        exit: { opacity: 0, height: 0 },
        transition: { duration: 0.35, ease: EASE_EDITORIAL },
      };

/** One printed line: label, dotted leader, amount. */
const SlipLine: React.FC<{ label: React.ReactNode; value: React.ReactNode; dim?: boolean; reduced: boolean | null }> = ({ label, value, dim, reduced }) => (
  <motion.li {...lineAnim(reduced)} className="overflow-hidden">
    <div className={`flex items-baseline gap-2 py-1.5 text-[14px] leading-snug ${dim ? "text-[#64615B]" : "text-[#2A2926]"}`}>
      <span className="min-w-0">{label}</span>
      <span aria-hidden="true" className="mb-[3px] min-w-[16px] flex-1 border-b border-dotted border-[#2A2926]/30" />
      <span className="shrink-0 tabular-nums">{value}</span>
    </div>
  </motion.li>
);

const Step: React.FC<{ n: number; label: string; children: React.ReactNode }> = ({ n, label, children }) => (
  <Reveal className="flex flex-col gap-5 border-t border-[#DEDAD3] pt-6">
    <p className="flex items-baseline gap-3">
      <span className="type-micro tabular-nums text-[#A9A59D]">{pad2(n)}</span>
      <span className="text-[20px] leading-tight tracking-[-0.02em] text-[#2A2926] min-[810px]:text-[22px]">{label}</span>
    </p>
    {children}
  </Reveal>
);

export const Estimator: React.FC<{ id?: string }> = ({ id = "estimate" }) => {
  const { estimator: E } = useContent();
  const reduced = useReducedMotion();
  const cur = E.currency || "€";

  const [picked, setPicked] = useState<string[]>(() => (E.services.length ? ["0"] : []));
  const [size, setSize] = useState(() => Math.min(1, Math.max(0, E.sizes.length - 1)));
  const [speed, setSpeed] = useState("0");
  const [extras, setExtras] = useState<number[]>([]);

  const sizeOpt = E.sizes[size] ?? { label: "", note: "", cost: 1, time: 1 };
  const speedOpt = E.speeds[Number(speed)] ?? { label: "", note: "", cost: 1, time: 1, timeline: "" };

  const est = useMemo(() => {
    const svc = picked.map((i) => E.services[Number(i)]).filter(Boolean);
    const ex = extras.map((i) => E.extras[i]).filter(Boolean);
    if (!svc.length) return null;
    const cost = (Number(sizeOpt.cost) || 1) * (Number(speedOpt.cost) || 1);
    const time = (Number(sizeOpt.time) || 1) * (Number(speedOpt.time) || 1);
    const low = round500(svc.reduce((a, s) => a + Number(s.low || 0), 0) * cost + ex.reduce((a, x) => a + Number(x.low || 0), 0));
    const high = round500(svc.reduce((a, s) => a + Number(s.high || 0), 0) * cost + ex.reduce((a, x) => a + Number(x.high || 0), 0));
    const n = svc.length;
    const wl = Math.max(2, Math.round((Math.max(...svc.map((s) => Number(s.weeksLow) || 0)) + (n - 1)) * time));
    const wh = Math.max(wl, Math.round((Math.max(...svc.map((s) => Number(s.weeksHigh) || 0)) + (n - 1) * 2) * time));
    return { svc, ex, low, high, wl, wh, cost };
  }, [picked, extras, sizeOpt, speedOpt, E.services, E.extras]);

  // A slip number that changes with what's on it, like a fresh print.
  const slipNo = useMemo(() => {
    const key = `${picked.join(",")}|${size}|${speed}|${extras.join(",")}`;
    let h = 7;
    for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) % 9973;
    return String(1000 + (h % 9000)).padStart(4, "0");
  }, [picked, size, speed, extras]);
  const today = useMemo(
    () => new Intl.DateTimeFormat(undefined, { day: "2-digit", month: "short", year: "numeric" }).format(new Date()),
    []
  );

  const send = () => {
    if (!est) return;
    const mid = (est.low + est.high) / 2;
    const budget = E.budgets.find((b) => !Number(b.upTo) || mid <= Number(b.upTo))?.label ?? "";
    const lines = [
      ...est.svc.map((s) => s.label),
      sizeOpt.label,
      speedOpt.label,
      ...est.ex.map((x) => x.label),
    ].filter(Boolean);
    updateBriefDraft({
      needs: est.svc.map((s) => s.need).filter(Boolean),
      budget,
      timeline: speedOpt.timeline || "",
      message: fill(E.message, {
        lines: lines.join(", "),
        range: `${money(est.low, cur)}–${money(est.high, cur)}`,
        weeks: `${est.wl}–${est.wh}`,
      }),
    });
    navigate("/contact", "brief");
  };

  const reset = () => {
    setPicked(E.services.length ? ["0"] : []);
    setSize(Math.min(1, Math.max(0, E.sizes.length - 1)));
    setSpeed("0");
    setExtras([]);
  };

  if (!E.show) return null;

  const range = (lo: number, hi: number) => (lo === hi ? money(lo, cur) : `${money(lo, cur)}–${money(hi, cur)}`);

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="section-pb editorial-gutter w-full scroll-mt-16 bg-[#F5F3EF]">
      <SectionHead id={`${id}-heading`} label={E.label} title={E.title} muted={E.muted} />

      <div className="grid grid-cols-1 gap-12 min-[1024px]:grid-cols-12 min-[1024px]:gap-3">
        {/* The controls */}
        <div className="flex flex-col gap-10 min-[1024px]:col-span-6">
          <Step n={1} label={E.servicesLabel}>
            <ToggleGroup type="multiple" value={picked} onValueChange={setPicked} aria-label={E.servicesLabel} className="flex flex-col gap-2 min-[560px]:grid min-[560px]:grid-cols-2">
              {E.services.map((s, i) => (
                <ToggleGroupItem key={i} value={String(i)} className="group/chip flex min-h-[64px] flex-col items-start justify-center gap-0.5 py-3">
                  <span className="text-[15px] leading-tight">{s.label}</span>
                  <span className="type-micro tabular-nums opacity-70">{range(Number(s.low), Number(s.high))}</span>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Step>

          {E.sizes.length ? (
            <Step n={2} label={E.sizeLabel}>
              <div className="flex flex-col gap-2">
                <Slider
                  min={0}
                  max={Math.max(0, E.sizes.length - 1)}
                  step={1}
                  value={[size]}
                  onValueChange={(v) => setSize(v[0] ?? 0)}
                  aria-label={E.sizeLabel}
                  valueText={E.sizes[size]?.label}
                />
                <div className="grid" style={{ gridTemplateColumns: `repeat(${E.sizes.length}, minmax(0, 1fr))` }}>
                  {E.sizes.map((s, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSize(i)}
                      className={`type-micro min-h-[36px] cursor-pointer transition-colors duration-300 ${
                        i === 0 ? "text-left" : i === E.sizes.length - 1 ? "text-right" : "text-center"
                      } ${i === size ? "text-[#2A2926]" : "text-[#6E6B64] hover:text-[#2A2926]"}`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={size}
                    initial={reduced ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.25 }}
                    className="type-small text-[#6E6B64]"
                  >
                    {sizeOpt.note}
                  </motion.p>
                </AnimatePresence>
              </div>
            </Step>
          ) : null}

          {E.speeds.length > 1 ? (
            <Step n={3} label={E.speedLabel}>
              <ToggleGroup type="single" value={speed} onValueChange={(v) => v && setSpeed(v)} aria-label={E.speedLabel}>
                {E.speeds.map((s, i) => (
                  <ToggleGroupItem key={i} value={String(i)} className="flex-col items-start justify-center gap-0.5 py-2.5">
                    <span className="text-[15px] leading-tight">{s.label}</span>
                    {s.note ? <span className="type-micro opacity-70">{s.note}</span> : null}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Step>
          ) : null}

          {E.extras.length ? (
            <Step n={E.speeds.length > 1 ? 4 : 3} label={E.extrasLabel}>
              <ul className="border-t border-[#DEDAD3]">
                {E.extras.map((x, i) => {
                  const on = extras.includes(i);
                  const id = `est-extra-${i}`;
                  return (
                    <li key={i} className="flex min-h-[56px] items-center justify-between gap-4 border-b border-[#DEDAD3]">
                      <label htmlFor={id} className="flex flex-1 cursor-pointer items-baseline justify-between gap-4 py-3">
                        <span className="text-[15px] text-[#2A2926]">{x.label}</span>
                        <span className="type-micro tabular-nums text-[#6E6B64]">+{range(Number(x.low), Number(x.high))}</span>
                      </label>
                      <Switch
                        id={id}
                        checked={on}
                        onCheckedChange={(c) => setExtras((cur) => (c ? [...cur, i] : cur.filter((n) => n !== i)))}
                      />
                    </li>
                  );
                })}
              </ul>
            </Step>
          ) : null}

          {/* Phones: the total rides along at the bottom while you choose. */}
          <div data-bottom-bar="" className="sticky bottom-3 z-10 flex items-center justify-between gap-4 bg-[#1C1B19] px-4 py-3 text-[#F5F3EF] min-[1024px]:hidden">
            <span className="type-micro text-[#F5F3EF]/70">{E.slip.totalLabel}</span>
            <span className="text-[18px] tabular-nums tracking-[-0.02em]">
              {est ? `${money(est.low, cur)}–${money(est.high, cur)}` : "—"}
            </span>
          </div>
        </div>

        {/* The slip */}
        <div className="min-[1024px]:col-span-5 min-[1024px]:col-start-8">
          <div className="min-[1024px]:sticky min-[1024px]:top-24">
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 24, rotate: -1.2 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.9, ease: EASE_EDITORIAL }}
              className="relative"
              aria-live="polite"
            >
              {/* Perforated top edge */}
              <div aria-hidden="true" className="wm-perf h-2.5 w-full" />
              <div className="bg-[#ECE9E3] px-6 pb-7 pt-5 min-[810px]:px-8">
                <div className="flex items-start justify-between gap-4 border-b border-dashed border-[#2A2926]/25 pb-4">
                  <div className="flex flex-col gap-1">
                    <span className="type-micro text-[#2A2926]">{E.slip.title}</span>
                    <span className="type-micro text-[#64615B]">{today}</span>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="type-micro tabular-nums text-[#2A2926]">
                      {E.slip.numberLabel} {slipNo}
                    </span>
                    <span className="type-micro text-[#64615B]">{E.slip.validLabel}</span>
                  </div>
                </div>

                <ul className="py-3">
                  <AnimatePresence initial={false}>
                    {est ? (
                      [
                        ...est.svc.map((s) => (
                          <SlipLine
                            reduced={reduced}
                            key={`s-${s.label}`}
                            label={s.label}
                            value={range(round500(Number(s.low) * est.cost), round500(Number(s.high) * est.cost))}
                          />
                        )),
                        ...est.ex.map((x) => <SlipLine reduced={reduced} key={`x-${x.label}`} label={x.label} value={`+${range(Number(x.low), Number(x.high))}`} />),
                        <SlipLine reduced={reduced} key="size" label={`${E.slip.sizeLine}: ${sizeOpt.label}`} value={`×${Number(sizeOpt.cost)}`} dim />,
                        E.speeds.length > 1 ? (
                          <SlipLine reduced={reduced} key="speed" label={`${E.slip.speedLine}: ${speedOpt.label}`} value={`×${Number(speedOpt.cost)}`} dim />
                        ) : null,
                      ]
                    ) : (
                      <motion.li key="empty" {...lineAnim(reduced)} className="type-small py-6 text-[#64615B]">
                        {E.slip.empty}
                      </motion.li>
                    )}
                  </AnimatePresence>
                </ul>

                <div className="relative flex flex-col gap-1 border-t border-dashed border-[#2A2926]/25 pt-5">
                  {/* A rubber stamp that lands once a range is printed */}
                  <AnimatePresence>
                    {est && !reduced ? (
                      <motion.span
                        key={slipNo}
                        aria-hidden="true"
                        initial={{ opacity: 0, scale: 1.6, rotate: -18 }}
                        animate={{ opacity: 0.85, scale: 1, rotate: -12 }}
                        exit={{ opacity: 0 }}
                        transition={{ type: "spring", stiffness: 420, damping: 22, delay: 0.25 }}
                        className="type-micro pointer-events-none absolute -top-3.5 right-0 bg-[#ECE9E3] border border-[#8E9A8B] px-2.5 py-1.5 tracking-[0.18em] text-[#8E9A8B]"
                      >
                        {E.label}
                      </motion.span>
                    ) : null}
                  </AnimatePresence>

                  <span className="type-micro text-[#64615B]">{E.slip.totalLabel}</span>
                  <p className="text-[clamp(36px,4.4vw,56px)] font-light leading-none tracking-[-0.04em] tabular-nums text-[#2A2926]">
                    {est ? (
                      <>
                        <Rolling value={est.low} format={(n) => money(round500(n), cur)} />
                        <span className="mx-[0.12em] text-[#64615B]">–</span>
                        <Rolling value={est.high} format={(n) => money(round500(n), cur)} />
                      </>
                    ) : (
                      "—"
                    )}
                  </p>
                  <p className="type-small pt-2 text-[#2A2926]">
                    {E.slip.timelineLabel}{" "}
                    <span className="tabular-nums">{est ? `${est.wl}–${est.wh} ${E.slip.weeksUnit}` : "—"}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-7">
                  <Button onClick={send} disabled={!est} className="w-full min-[480px]:w-auto">
                    <span>{E.sendLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Button>
                  <button
                    type="button"
                    onClick={reset}
                    className="type-micro inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[#64615B] hover:text-[#2A2926]"
                  >
                    <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
                    {E.resetLabel}
                  </button>
                </div>
              </div>
              <div aria-hidden="true" className="wm-perf wm-perf-bottom h-2.5 w-full" />

            </motion.div>
            <p className="type-small pt-5 text-[#6E6B64]">{E.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
};
