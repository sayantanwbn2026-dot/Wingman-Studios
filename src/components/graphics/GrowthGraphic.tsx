import { motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import React, { useEffect, useId, useRef } from "react";
import { fontsReady } from "../../motion/fonts";
import { Canvas, LiveText, Micro, PALETTES, Panel, useSeg, type GraphicProps, type GraphicStep, type Palette } from "./shared";

/* Marketing, as Lett Health happened: the positioning line types itself
   out, the cost per booked consultation draws down across two quarters to
   −54%, the channels fill in, and the monthly report ticks itself off. */

export const GROWTH_STEPS: GraphicStep[] = [
  { at: 0, title: "Positioning first", text: "The line came from the receptionists who answer the phone all day." },
  { at: 0.3, title: "Cost per booking, halved", text: "Fewer, sharper campaigns organised by symptom. Down 54% in two quarters." },
  { at: 0.68, title: "One report everyone reads", text: "Bookings, cost and no-shows — monthly, in plain words." },
];

// Indexed cost per booked consultation: 100 at the start, 46 two quarters on.
const SERIES = [100, 99, 101, 95, 90, 85, 78, 71, 64, 57, 51, 46];
const X0 = 44;
const X1 = 356;
const yFor = (v: number) => 300 - ((v - 30) / 75) * 128;
const PTS = SERIES.map((v, i) => [X0 + ((X1 - X0) * i) / (SERIES.length - 1), yFor(v)] as const);
const LINE = PTS.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
const AREA = `${LINE} L${X1} 300 L${X0} 300 Z`;
const LINE1 = "The clinic that tells you what’s wrong";
const LINE2 = "before it sells you anything.";
const STOPS = SERIES.map((_, i) => i / (SERIES.length - 1));

const Bar: React.FC<{ p: MotionValue<number>; i: number; label: string; share: number; pal: Palette }> = ({ p, i, label, share, pal }) => {
  const s = useSeg(p, 0.5 + i * 0.05, 0.66 + i * 0.05);
  const y = 386 + i * 26;
  return (
    <g>
      <text x={36} y={y} fontSize={7.5} fill={pal.ink}>
        {label}
      </text>
      <rect x={36} y={y + 5} width={146} height={5} fill={pal.line} />
      <motion.rect x={36} y={y + 5} width={146 * share} height={5} fill={pal.ink} style={{ scaleX: s, originX: 0, transformBox: "fill-box" }} />
    </g>
  );
};

const Check: React.FC<{ p: MotionValue<number>; i: number; label: string; pal: Palette }> = ({ p, i, label, pal }) => {
  const s = useSeg(p, 0.72 + i * 0.06, 0.8 + i * 0.06);
  const y = 382 + i * 22;
  return (
    <g>
      <motion.rect x={218} y={y - 8} width={10} height={10} fill={pal.ink} style={{ opacity: s }} />
      <rect x={218} y={y - 8} width={10} height={10} fill="none" stroke={pal.ink} strokeWidth={0.75} />
      <motion.path d={`M220.5 ${y - 3} l2 2 l3.6 -4`} fill="none" stroke={pal.inverse} strokeWidth={1.2} style={{ pathLength: s }} />
      <text x={236} y={y} fontSize={7.5} fill={pal.ink}>
        {label}
      </text>
    </g>
  );
};

export const GrowthGraphic: React.FC<GraphicProps> = ({ progress: p, tone = "light", className }) => {
  const pal = PALETTES[tone];
  const uid = useId().replace(/:/g, "");
  const clipId = `gg-type-${uid}`;
  const areaId = `gg-area-${uid}`;

  const card = useSeg(p, 0, 0.06);
  // Typewriter: the clip snaps to whole characters, the caret rides its edge.
  // Widths are measured once the font has loaded, so the caret never floats.
  const typing = useSeg(p, 0.04, 0.28, true);
  const r1 = useRef<SVGTextElement | null>(null);
  const r2 = useRef<SVGTextElement | null>(null);
  const w1 = useMotionValue(262);
  const w2 = useMotionValue(196);
  useEffect(() => {
    const measure = () => {
      if (r1.current) w1.set(r1.current.getComputedTextLength());
      if (r2.current) w2.set(r2.current.getComputedTextLength());
    };
    measure();
    void fontsReady().then(measure);
  }, [w1, w2]);
  const SPLIT = 0.56;
  const step = (f: number, n: number) => Math.floor(Math.min(Math.max(f, 0), 1) * n) / n;
  const f1 = useTransform(typing, (t) => step(t / SPLIT, LINE1.length));
  const f2 = useTransform(typing, (t) => step((t - SPLIT) / (1 - SPLIT), LINE2.length));
  const clip1 = useTransform([f1, w1] as MotionValue<number>[], ([f, w]: number[]) => f * w + (f > 0 ? 1 : 0));
  const clip2 = useTransform([f2, w2] as MotionValue<number>[], ([f, w]: number[]) => f * w + (f > 0 ? 1 : 0));
  const caretX = useTransform([typing, clip1, clip2] as MotionValue<number>[], ([t, a, b]: number[]) => 36 + (t < SPLIT ? a : b) + 1);
  const caretY = useTransform(typing, (t) => (t < SPLIT ? 55 : 73));
  const caretOn = useTransform(typing, [0, 0.02, 0.97, 1], [0, 1, 1, 0]);

  const chart = useSeg(p, 0.24, 0.32);
  const draw = useSeg(p, 0.32, 0.64, true);
  const area = useTransform(draw, [0.2, 1], [0, 1]);
  const dotX = useTransform(draw, STOPS, PTS.map(([x]) => x));
  const dotY = useTransform(draw, STOPS, PTS.map(([, y]) => y));
  const drop = useTransform(draw, STOPS, SERIES.map((v) => 100 - v));

  const halo = useTransform(chart, [0, 1], [0, 0.22]);
  const channels = useSeg(p, 0.48, 0.56);
  const report = useSeg(p, 0.66, 0.74);
  const sent = useSeg(p, 0.9, 0.98);

  return (
    <Canvas tone={tone} className={className} label="A positioning line typing itself out, a chart of cost per booked consultation falling 54% over two quarters, channel bars filling, and a monthly report checking itself off.">
      <defs>
        <clipPath id={clipId}>
          <motion.rect x={36} y={52} height={20} width={clip1} />
          <motion.rect x={36} y={70} height={20} width={clip2} />
        </clipPath>
        <linearGradient id={areaId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pal.live} stopOpacity={0.35} />
          <stop offset="1" stopColor={pal.live} stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* Positioning */}
      <Panel seg={card} x={24} y={24} w={352} h={84} pal={pal}>
        <Micro x={36} y={42} fill={pal.soft}>
          Positioning
        </Micro>
        <g clipPath={`url(#${clipId})`}>
          <text ref={r1} x={36} y={66} fontSize={14} letterSpacing={-0.4} fill={pal.ink}>
            {LINE1}
          </text>
          <text ref={r2} x={36} y={84} fontSize={14} letterSpacing={-0.4} fill={pal.soft}>
            {LINE2}
          </text>
        </g>
        <motion.rect x={caretX} y={caretY} width={1.2} height={14} fill={pal.live} style={{ opacity: caretOn }} />
      </Panel>

      {/* Chart */}
      <Panel seg={chart} x={24} y={120} w={352} h={216} pal={pal}>
        <Micro x={36} y={138} fill={pal.soft}>
          Cost per booked consultation
        </Micro>
        <LiveText
          value={drop}
          format={(v) => (v < 0.5 ? "0%" : `−${Math.round(v)}%`)}
          x={364}
          y={146}
          fontSize={24}
          fontWeight={300}
          letterSpacing={-1}
          textAnchor="end"
          fill={pal.ink}
        />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={X0} x2={X1} y1={172 + i * 42.6} y2={172 + i * 42.6} stroke={pal.line} strokeWidth={0.75} />
        ))}
        <line x1={X0} x2={X1} y1={yFor(100)} y2={yFor(100)} stroke={pal.faint} strokeWidth={0.75} strokeDasharray="2 3" />
        {[
          { x: X0, t: "Start", a: "start" as const },
          { x: (X0 + X1) / 2, t: "Quarter 1", a: "middle" as const },
          { x: X1, t: "Quarter 2", a: "end" as const },
        ].map((l) => (
          <Micro key={l.t} x={l.x} y={322} fill={pal.faint} textAnchor={l.a} fontSize={6}>
            {l.t}
          </Micro>
        ))}
        <motion.path d={AREA} fill={`url(#${areaId})`} style={{ opacity: area }} />
        <motion.path d={LINE} fill="none" stroke={pal.ink} strokeWidth={1.5} style={{ pathLength: draw }} />
        <motion.circle cx={dotX} cy={dotY} r={9} fill={pal.live} style={{ opacity: halo }} />
        <motion.circle cx={dotX} cy={dotY} r={3.5} fill={pal.live} style={{ opacity: chart }} />
      </Panel>

      {/* Channels */}
      <Panel seg={channels} x={24} y={348} w={170} h={128} pal={pal}>
        <Micro x={36} y={366} fill={pal.soft}>
          Bookings by channel
        </Micro>
        {[
          { l: "Search, by symptom", s: 0.86 },
          { l: "Lifecycle email", s: 0.58 },
          { l: "Organic", s: 0.4 },
        ].map((b, i) => (
          <Bar key={b.l} p={p} i={i} label={b.l} share={b.s} pal={pal} />
        ))}
      </Panel>

      {/* Report */}
      <Panel seg={report} x={206} y={348} w={170} h={128} pal={pal}>
        <Micro x={218} y={366} fill={pal.soft}>
          Monthly report
        </Micro>
        {["Bookings by symptom", "Cost per booking", "No-shows this month"].map((l, i) => (
          <Check key={l} p={p} i={i} label={l} pal={pal} />
        ))}
        <motion.g style={{ opacity: sent }}>
          <circle cx={221} cy={461} r={2.5} fill={pal.live} />
          <Micro x={229} y={464} fill={pal.soft} fontSize={6.5}>
            Sent · read by everyone
          </Micro>
        </motion.g>
      </Panel>
    </Canvas>
  );
};
