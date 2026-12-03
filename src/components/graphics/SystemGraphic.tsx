import { motion, useTransform, type MotionValue } from "framer-motion";
import React from "react";
import { Canvas, LiveText, Micro, PALETTES, Panel, useLerp, useSeg, type GraphicProps, type GraphicStep, type Palette } from "./shared";

/* Product & systems, as Havn happened: forty-one button styles found in the
   audit collapse into three, the tokens and the code arrive, and one library
   wires itself out to the four squads that ship from it. */

export const SYSTEM_STEPS: GraphicStep[] = [
  { at: 0, title: "An honest audit", text: "Every screen printed and pinned: forty-one button styles in production." },
  { at: 0.3, title: "Three, chosen together", text: "Decided once, built in code, with tokens for colour, type and spacing." },
  { at: 0.66, title: "Four squads, one library", text: "Every squad ships from the same components, documented for the person in a hurry." },
];

const COLS = 6;
const CHIPS = Array.from({ length: 41 }, (_, i) => {
  const c = i % COLS;
  const r = Math.floor(i / COLS);
  // Deterministic "mess": widths, corner radii and fills that almost agree.
  const w = 34 + ((i * 7) % 5) * 4;
  const rx = [0, 2, 4, 8, 1][(i * 3) % 5];
  const kind = (i * 5) % 3; // 0 filled, 1 outlined, 2 tinted
  return { i, x: 38 + c * 55 + (52 - w) / 2, y: 56 + r * 25, w, rx, kind, target: i % 3 };
});
const TARGETS = [
  { x: 52, label: "Primary" },
  { x: 164, label: "Secondary" },
  { x: 276, label: "Quiet" },
];
const TW = 72;
const TH = 22;
const TY = 128;

const Chip: React.FC<{ p: MotionValue<number>; chip: (typeof CHIPS)[number]; pal: Palette }> = ({ p, chip, pal }) => {
  const appear = useSeg(p, (chip.i % 13) * 0.006, 0.08 + (chip.i % 13) * 0.006);
  const move = useSeg(p, 0.16 + (chip.i % 7) * 0.014, 0.36 + (chip.i % 7) * 0.008);
  const t = TARGETS[chip.target];
  const dx = useLerp(move, 0, t.x + TW / 2 - (chip.x + chip.w / 2));
  const dy = useLerp(move, 0, TY + TH / 2 - (chip.y + 8));
  const opacity = useTransform([appear, move] as MotionValue<number>[], ([a, m]: number[]) => a * (m < 0.75 ? 1 : 1 - (m - 0.75) / 0.25));
  const fill = chip.kind === 0 ? pal.ink : chip.kind === 2 ? pal.fill : "none";
  const ink = chip.kind === 0 ? pal.inverse : pal.ink;
  return (
    <motion.g style={{ x: dx, y: dy, opacity }}>
      <rect x={chip.x} y={chip.y} width={chip.w} height={16} rx={chip.rx} fill={fill} stroke={chip.kind === 1 ? pal.ink : "none"} strokeWidth={0.75} />
      <text x={chip.x + chip.w / 2} y={chip.y + 10.5} fontSize={5.5} textAnchor="middle" fill={ink}>
        Button
      </text>
    </motion.g>
  );
};

const Squad: React.FC<{ p: MotionValue<number>; i: number; pal: Palette }> = ({ p, i, pal }) => {
  const s = useSeg(p, 0.7 + i * 0.04, 0.84 + i * 0.03);
  const lit = useSeg(p, 0.84 + i * 0.03, 0.9 + i * 0.03);
  const y = 392 + i * 20;
  const d = `M128 420 C 196 420, 196 ${y + 8}, 268 ${y + 8}`;
  return (
    <g>
      <motion.path d={d} fill="none" stroke={pal.soft} strokeWidth={0.9} style={{ pathLength: s }} />
      <motion.g style={{ opacity: s }}>
        <rect x={268} y={y} width={96} height={16} fill={pal.panel} stroke={pal.line} />
        <motion.circle cx={278} cy={y + 8} r={2.5} fill={pal.live} style={{ opacity: lit }} />
        <text x={286} y={y + 10.5} fontSize={7} fill={pal.ink}>
          Squad {"ABCD"[i]}
        </text>
        <motion.text x={358} y={y + 10.5} fontSize={5.5} fill={pal.live} textAnchor="end" letterSpacing={0.6} style={{ opacity: lit }}>
          SHIPPING
        </motion.text>
      </motion.g>
    </g>
  );
};

const Row: React.FC<{ seg: MotionValue<number>; children: React.ReactNode }> = ({ seg, children }) => {
  const x = useLerp(seg, -10, 0);
  return <motion.g style={{ opacity: seg, x }}>{children}</motion.g>;
};

export const SystemGraphic: React.FC<GraphicProps> = ({ progress: p, tone = "light", className }) => {
  const pal = PALETTES[tone];

  const audit = useSeg(p, 0, 0.06);
  const merge = useSeg(p, 0.16, 0.4, true);
  const count = useTransform(merge, [0, 1], [41, 3]);
  const finals = useSeg(p, 0.34, 0.44);
  const finalsY = useLerp(finals, 6, 0);
  const guides = useTransform(merge, [0.6, 1], [0, 1]);

  const tokens = useSeg(p, 0.44, 0.52);
  const t1 = useSeg(p, 0.48, 0.56);
  const t2 = useSeg(p, 0.51, 0.59);
  const t3 = useSeg(p, 0.54, 0.62);
  const code = useSeg(p, 0.5, 0.58);
  const c1 = useSeg(p, 0.54, 0.6);
  const c2 = useSeg(p, 0.57, 0.63);
  const c3 = useSeg(p, 0.6, 0.66);

  const lib = useSeg(p, 0.64, 0.72);
  const squads = useTransform(p, [0.84, 0.96], [0, 4], { clamp: true });

  return (
    <Canvas tone={tone} className={className} label="Forty-one inconsistent button styles collapsing into three, design tokens and component code appearing, and one library connecting to four product squads.">
      {/* Audit */}
      <Panel seg={audit} x={24} y={24} w={352} h={210} pal={pal}>
        <Micro x={36} y={42} fill={pal.soft}>
          Button styles in production
        </Micro>
        <LiveText value={count} format={(v) => String(Math.round(v))} x={364} y={46} fontSize={22} fontWeight={300} letterSpacing={-0.8} textAnchor="end" fill={pal.ink} />
      </Panel>

      {CHIPS.map((chip) => (
        <Chip key={chip.i} p={p} chip={chip} pal={pal} />
      ))}

      <motion.g style={{ opacity: guides }}>
        {TARGETS.map((t) => (
          <rect key={t.x} x={t.x - 4} y={TY - 4} width={TW + 8} height={TH + 8} fill="none" stroke={pal.live} strokeWidth={0.75} strokeDasharray="2 2" />
        ))}
      </motion.g>

      <motion.g style={{ opacity: finals, y: finalsY }}>
        {TARGETS.map((t, i) => (
          <g key={t.label}>
            <rect
              x={t.x}
              y={TY}
              width={TW}
              height={TH}
              fill={i === 0 ? pal.ink : i === 1 ? pal.panel : "none"}
              stroke={i === 1 ? pal.ink : "none"}
              strokeWidth={0.75}
            />
            <text x={t.x + TW / 2} y={TY + 14} fontSize={7} textAnchor="middle" fill={i === 0 ? pal.inverse : pal.ink} textDecoration={i === 2 ? "underline" : undefined}>
              {t.label}
            </text>
            <Micro x={t.x + TW / 2} y={TY + 44} fill={pal.faint} textAnchor="middle" fontSize={6}>
              {`variant="${t.label.toLowerCase()}"`}
            </Micro>
          </g>
        ))}
        <Micro x={36} y={220} fill={pal.soft}>
          Chosen together · 4 squads
        </Micro>
      </motion.g>

      {/* Tokens */}
      <Panel seg={tokens} x={24} y={246} w={170} h={110} pal={pal}>
        <Micro x={36} y={264} fill={pal.soft}>
          Tokens
        </Micro>
        <Row seg={t1}>
          <rect x={36} y={276} width={10} height={10} fill={pal.ink} />
          <text x={54} y={284} fontSize={7} fill={pal.ink}>color.ink</text>
          <text x={182} y={284} fontSize={6.5} fill={pal.faint} textAnchor="end">#2A2926</text>
        </Row>
        <Row seg={t2}>
          <rect x={36} y={300} width={16} height={6} fill={pal.fill} stroke={pal.soft} strokeWidth={0.5} />
          <text x={60} y={306} fontSize={7} fill={pal.ink}>space.4</text>
          <text x={182} y={306} fontSize={6.5} fill={pal.faint} textAnchor="end">16px</text>
        </Row>
        <Row seg={t3}>
          <text x={36} y={330} fontSize={10} fill={pal.ink}>Aa</text>
          <text x={54} y={329} fontSize={7} fill={pal.ink}>type.body</text>
          <text x={182} y={329} fontSize={6.5} fill={pal.faint} textAnchor="end">16 / 24</text>
        </Row>
      </Panel>

      {/* Code */}
      <Panel seg={code} x={206} y={246} w={170} h={110} pal={pal}>
        <Micro x={218} y={264} fill={pal.soft}>
          Button.tsx
        </Micro>
        <g fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize={6.6}>
          <motion.text x={218} y={284} fill={pal.soft} style={{ opacity: c1 }}>
            {"export const Button = ({"}
          </motion.text>
          <motion.text x={226} y={298} fill={pal.ink} style={{ opacity: c2 }}>
            {"variant = \"primary\","}
          </motion.text>
          <motion.text x={218} y={312} fill={pal.soft} style={{ opacity: c2 }}>
            {"}) => ("}
          </motion.text>
          <motion.text x={226} y={326} fill={pal.ink} style={{ opacity: c3 }}>
            {"<button data-variant={variant} />"}
          </motion.text>
          <motion.text x={218} y={340} fill={pal.soft} style={{ opacity: c3 }}>
            {");"}
          </motion.text>
        </g>
      </Panel>

      {/* Library → squads */}
      <Panel seg={lib} x={24} y={368} w={352} h={108} pal={pal}>
        <Micro x={36} y={386} fill={pal.soft}>
          One library
        </Micro>
        <LiveText value={squads} format={(v) => `${Math.round(v)} / 4 shipping`} x={364} y={386} fontSize={7} letterSpacing={0.8} textAnchor="end" fill={pal.soft} />
        <rect x={36} y={404} width={92} height={32} fill={pal.ink} />
        <text x={82} y={423.5} fontSize={8} textAnchor="middle" fill={pal.inverse}>
          @havn/ui
        </text>
      </Panel>
      {[0, 1, 2, 3].map((i) => (
        <Squad key={i} p={p} i={i} pal={pal} />
      ))}
    </Canvas>
  );
};
