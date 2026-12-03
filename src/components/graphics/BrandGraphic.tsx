import { motion, useTransform, type MotionValue } from "framer-motion";
import React from "react";
import { Canvas, LiveText, Micro, PALETTES, Panel, useLerp, useSeg, type GraphicProps, type GraphicStep, type Palette } from "./shared";

/* Branding, as Kvartal happened: a construction grid draws itself, the
   wordmark rises onto its cap-height and baseline, the palette and the
   signage type arrive, and the guideline book fans open to sixty pages. */

export const BRAND_STEPS: GraphicStep[] = [
  { at: 0, title: "A name with a place in it", text: "Kvartal — the quarter. Short enough for a hoarding, easy to say in every language the buyers speak." },
  { at: 0.4, title: "Type built for signage", text: "Drawn for distance first: generous apertures and a heavy weight for wayfinding." },
  { at: 0.66, title: "A book people open", text: "Sixty pages organised by task. No exceptions requested in six months." },
];

const WORD = "KVARTAL".split("");
const SWATCHES = [
  { name: "Granite", hex: "#2A2926", ink: "#F5F3EF" },
  { name: "Oak", hex: "#6B5E52", ink: "#F5F3EF" },
  { name: "Limestone", hex: "#C9BFB0", ink: "#2A2926" },
  { name: "Plaster", hex: "#F1ECE4", ink: "#2A2926" },
];

const Letter: React.FC<{ p: MotionValue<number>; i: number; ch: string; pal: Palette }> = ({ p, i, ch, pal }) => {
  const s = useSeg(p, 0.18 + i * 0.022, 0.32 + i * 0.022);
  const y = useLerp(s, 26, 0);
  return (
    <motion.text
      x={200 + (i - 3) * 44}
      y={170}
      fontSize={58}
      fontWeight={500}
      textAnchor="middle"
      fill={pal.ink}
      style={{ opacity: s, y }}
    >
      {ch}
    </motion.text>
  );
};

const Swatch: React.FC<{ p: MotionValue<number>; i: number; pal: Palette }> = ({ p, i, pal }) => {
  const s = useSeg(p, 0.4 + i * 0.03, 0.52 + i * 0.03);
  const h = useLerp(s, 0, 70);
  const label = useTransform(s, [0.6, 1], [0, 1]);
  const sw = SWATCHES[i];
  const x = 24 + i * 90;
  return (
    <g>
      <motion.rect x={x} y={268} width={82} height={h} fill={sw.hex} stroke={pal.line} />
      <motion.g style={{ opacity: label }}>
        <text x={x + 8} y={322} fontSize={7.5} fill={sw.ink}>
          {sw.name}
        </text>
        <text x={x + 8} y={332} fontSize={6} fill={sw.ink} opacity={0.7} letterSpacing={0.5}>
          {sw.hex}
        </text>
      </motion.g>
    </g>
  );
};

const Page: React.FC<{ fan: MotionValue<number>; i: number; pal: Palette }> = ({ fan, i, pal }) => {
  const rotate = useLerp(fan, 0, i * 5);
  return (
    <motion.g style={{ rotate, originX: "0%", originY: "100%", transformBox: "fill-box" }}>
      <rect x={222} y={364} width={52} height={74} fill={pal.panel} stroke={pal.soft} strokeWidth={0.75} />
      <rect x={229} y={373} width={28} height={3} fill={pal.faint} />
      <rect x={229} y={380} width={36} height={2} fill={pal.line} />
      <rect x={229} y={385} width={32} height={2} fill={pal.line} />
    </motion.g>
  );
};

export const BrandGraphic: React.FC<GraphicProps> = ({ progress: p, tone = "light", className }) => {
  const pal = PALETTES[tone];

  const board = useSeg(p, 0, 0.08);
  const grid = useSeg(p, 0.02, 0.18);
  const guides = useSeg(p, 0.1, 0.22);
  const circles = useSeg(p, 0.12, 0.3);
  const settle = useSeg(p, 0.34, 0.42);
  const guideFade = useLerp(settle, 1, 0.35);

  const type = useSeg(p, 0.5, 0.62);
  const scale = useSeg(p, 0.56, 0.68);

  const book = useSeg(p, 0.62, 0.7);
  const fan = useSeg(p, 0.68, 0.84);
  const pages = useLerp(fan, 0, 60);
  const badge = useSeg(p, 0.86, 0.96);

  const vLines = Array.from({ length: 11 }, (_, i) => 40 + i * 32);
  const hLines = Array.from({ length: 7 }, (_, i) => 48 + i * 32);

  return (
    <Canvas tone={tone} className={className} label="A construction grid drawing itself, the Kvartal wordmark rising onto its guides, a four-colour palette, signage type and a sixty-page guideline book fanning open.">
      {/* Artboard */}
      <motion.g style={{ opacity: board }}>
        <rect x={24} y={24} width={352} height={232} fill={pal.panel} stroke={pal.line} />
        <Micro x={36} y={40} fill={pal.soft}>
          Wordmark · construction
        </Micro>
        <Micro x={364} y={40} fill={pal.faint} textAnchor="end">
          1:1
        </Micro>
      </motion.g>

      <motion.g style={{ opacity: guideFade }}>
        {vLines.map((x, i) => (
          <motion.line key={`v${x}`} x1={x} x2={x} y1={48} y2={244} stroke={pal.line} strokeWidth={0.75} style={{ pathLength: grid, opacity: i % 2 ? 0.6 : 1 }} />
        ))}
        {hLines.map((y) => (
          <motion.line key={`h${y}`} x1={36} x2={364} y1={y} y2={y} stroke={pal.line} strokeWidth={0.75} style={{ pathLength: grid }} />
        ))}
        {[112, 200, 288].map((cx) => (
          <motion.circle key={cx} cx={cx} cy={149} r={34} fill="none" stroke={pal.faint} strokeWidth={0.75} style={{ pathLength: circles }} />
        ))}
      </motion.g>

      {/* Cap height and baseline */}
      <motion.g style={{ opacity: guides }}>
        <line x1={36} x2={364} y1={128} y2={128} stroke={pal.live} strokeWidth={0.75} strokeDasharray="3 3" />
        <line x1={36} x2={364} y1={170} y2={170} stroke={pal.live} strokeWidth={0.75} strokeDasharray="3 3" />
        <Micro x={36} y={124} fill={pal.live} fontSize={6}>
          Cap height
        </Micro>
        <Micro x={36} y={180} fill={pal.live} fontSize={6}>
          Baseline
        </Micro>
      </motion.g>

      {WORD.map((ch, i) => (
        <Letter key={i} p={p} i={i} ch={ch} pal={pal} />
      ))}

      <motion.g style={{ opacity: settle }}>
        <Micro x={200} y={214} fill={pal.soft} textAnchor="middle">
          Kvartal — the quarter
        </Micro>
      </motion.g>

      {/* Palette */}
      {SWATCHES.map((_, i) => (
        <Swatch key={i} p={p} i={i} pal={pal} />
      ))}

      {/* Type */}
      <Panel seg={type} x={24} y={352} w={170} h={124} pal={pal}>
        <Micro x={36} y={370} fill={pal.soft}>
          Signage · Heavy
        </Micro>
        <text x={36} y={444} fontSize={58} fontWeight={700} letterSpacing={-2} fill={pal.ink}>
          Aa
        </text>
        <motion.g style={{ opacity: scale }}>
          {[
            { s: 22, y: 400 },
            { s: 15, y: 422 },
            { s: 10, y: 440 },
            { s: 7, y: 455 },
          ].map((t) => (
            <g key={t.s}>
              <text x={124} y={t.y} fontSize={t.s} fontWeight={600} fill={pal.ink}>
                Kv
              </text>
              <text x={182} y={t.y} fontSize={6} fill={pal.faint} textAnchor="end">
                {t.s * 4}
              </text>
            </g>
          ))}
        </motion.g>
      </Panel>

      {/* Guideline book */}
      <Panel seg={book} x={206} y={352} w={170} h={124} pal={pal}>
        {[0, 1, 2, 3].map((i) => (
          <Page key={i} fan={fan} i={i} pal={pal} />
        ))}
        <LiveText value={pages} format={(v) => String(Math.round(v))} x={364} y={400} fontSize={30} fontWeight={300} letterSpacing={-1.2} textAnchor="end" fill={pal.ink} />
        <Micro x={364} y={414} fill={pal.faint} textAnchor="end">
          Pages
        </Micro>
        <motion.g style={{ opacity: badge }}>
          <circle cx={221} cy={463} r={2.5} fill={pal.live} />
          <Micro x={229} y={466} fill={pal.soft} fontSize={6.5}>
            0 exceptions · 6 mo
          </Micro>
        </motion.g>
      </Panel>
    </Canvas>
  );
};
