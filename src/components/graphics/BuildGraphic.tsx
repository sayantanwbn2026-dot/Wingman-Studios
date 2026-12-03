import { motion, useTransform, type MotionValue } from "framer-motion";
import React, { useId } from "react";
import { Canvas, LiveText, Micro, PALETTES, Panel, useLerp, useSeg, type GraphicProps, type GraphicStep, type Palette } from "./shared";

/* Web development, as Northbound happened: the storefront assembles itself,
   a performance budget sweeps every template, the Lighthouse ring fills to
   97, and the build clock runs down from an afternoon to nine minutes. */

export const BUILD_STEPS: GraphicStep[] = [
  { at: 0, title: "The storefront, rebuilt", text: "180 pages on a content model the marketing team runs themselves." },
  { at: 0.4, title: "A budget on every page", text: "Performance checked in CI on every template — a median Lighthouse score of 97 on mobile." },
  { at: 0.6, title: "Deploys in minutes", text: "From an afternoon to nine minutes, on every deploy." },
];

const fmtMinutes = (m: number) => {
  const r = Math.round(m);
  return r >= 60 ? `${Math.floor(r / 60)}h ${String(r % 60).padStart(2, "0")}m` : `${r} min`;
};

const ProductCard: React.FC<{ p: MotionValue<number>; i: number; pal: Palette; heroId: string }> = ({ p, i, pal, heroId }) => {
  const s = useSeg(p, 0.2 + i * 0.05, 0.34 + i * 0.05);
  const y = useLerp(s, 16, 0);
  const x = 36 + i * 112;
  return (
    <motion.g style={{ opacity: s, y }}>
      <rect x={x} y={180} width={104} height={104} fill={pal.panel} stroke={pal.line} />
      <rect x={x} y={180} width={104} height={64} fill={`url(#${heroId})`} opacity={0.55 + i * 0.15} />
      <rect x={x + 8} y={254} width={52} height={4} fill={pal.ink} />
      <rect x={x + 8} y={264} width={30} height={4} fill={pal.faint} />
      <rect x={x + 70} y={256} width={26} height={14} fill="none" stroke={pal.ink} />
      <text x={x + 83} y={265.5} fontSize={6} textAnchor="middle" fill={pal.ink}>
        Add
      </text>
    </motion.g>
  );
};

export const BuildGraphic: React.FC<GraphicProps> = ({ progress: p, tone = "light", className }) => {
  const pal = PALETTES[tone];
  const uid = useId().replace(/:/g, "");
  const heroId = `bg-hero-${uid}`;

  const win = useSeg(p, 0, 0.1);
  const winY = useLerp(win, 18, 0);
  const nav = useSeg(p, 0.06, 0.16);
  const hero = useSeg(p, 0.1, 0.28);
  const h1 = useSeg(p, 0.18, 0.3);
  const h2 = useSeg(p, 0.22, 0.34);

  const scan = useSeg(p, 0.36, 0.52, true);
  const scanY = useLerp(scan, 50, 294);
  const scanO = useTransform(scan, [0, 0.08, 0.9, 1], [0, 1, 1, 0]);
  const passed = useTransform(scan, [0, 1], [0, 244]);
  const tagY = useTransform(scanY, (v) => v - 13);
  const tagTextY = useTransform(scanY, (v) => v - 5.5);

  const lh = useSeg(p, 0.4, 0.5);
  const ring = useSeg(p, 0.46, 0.7);
  const ringLen = useLerp(ring, 0, 0.97);
  const score = useLerp(ring, 0, 97);

  const bt = useSeg(p, 0.54, 0.62);
  const shrink = useSeg(p, 0.62, 0.86);
  const minutes = useLerp(shrink, 250, 9);
  const bar = useLerp(shrink, 1, 0.05);
  const before = useTransform(shrink, [0, 0.5], [1, 0]);
  const after = useTransform(shrink, [0.6, 1], [0, 1]);

  const toast = useSeg(p, 0.86, 0.96);
  const toastY = useLerp(toast, 12, 0);

  return (
    <Canvas tone={tone} className={className} label="A storefront assembling itself, a performance check passing every page, a Lighthouse score of 97 and build time falling from an afternoon to nine minutes.">
      <defs>
        <linearGradient id={heroId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8E9A8B" />
          <stop offset="1" stopColor="#5E5B55" />
        </linearGradient>
      </defs>

      {/* Browser */}
      <motion.g style={{ opacity: win, y: winY }}>
        <rect x={24} y={24} width={352} height={272} fill={pal.panel} stroke={pal.line} />
        <line x1={24} x2={376} y1={46} y2={46} stroke={pal.line} />
        {[36, 46, 56].map((cx) => (
          <circle key={cx} cx={cx} cy={35} r={2.6} fill={pal.faint} />
        ))}
        <rect x={130} y={29.5} width={140} height={11} fill={pal.bg} />
        <text x={200} y={37.5} fontSize={6.5} textAnchor="middle" fill={pal.soft}>
          northbound.com/kits
        </text>
      </motion.g>

      {/* Nav */}
      <motion.g style={{ opacity: nav }}>
        <text x={36} y={63} fontSize={7} letterSpacing={1.6} fill={pal.ink} fontWeight={600}>
          NORTHBOUND
        </text>
        {[270, 292, 314].map((x) => (
          <rect key={x} x={x} y={58.5} width={16} height={3} fill={pal.faint} />
        ))}
        <rect x={354} y={55} width={9} height={9} fill="none" stroke={pal.ink} />
      </motion.g>

      {/* Hero */}
      <motion.rect
        x={36}
        y={72}
        width={328}
        height={96}
        fill={`url(#${heroId})`}
        style={{ scaleX: hero, originX: 0, transformBox: "fill-box" }}
      />
      <motion.rect x={48} y={124} width={150} height={8} fill="#F5F3EF" style={{ scaleX: h1, originX: 0, transformBox: "fill-box" }} />
      <motion.rect x={48} y={137} width={104} height={8} fill="#F5F3EF" opacity={0.75} style={{ scaleX: h2, originX: 0, transformBox: "fill-box" }} />
      <motion.g style={{ opacity: h2 }}>
        <rect x={48} y={152} width={46} height={10} fill="#F5F3EF" />
        <text x={71} y={159} fontSize={5.5} textAnchor="middle" fill="#2A2926" letterSpacing={0.6}>
          SHOP KITS
        </text>
      </motion.g>

      {[0, 1, 2].map((i) => (
        <ProductCard key={i} p={p} i={i} pal={pal} heroId={heroId} />
      ))}

      {/* Performance budget sweep */}
      <motion.rect x={24} y={50} width={3} height={passed} fill={pal.live} style={{ opacity: lh }} />
      <motion.g style={{ opacity: scanO }}>
        <motion.line x1={24} x2={376} y1={scanY} y2={scanY} stroke={pal.live} strokeWidth={1} />
        <motion.rect x={300} y={tagY} width={76} height={11} fill={pal.live} />
        <motion.text x={338} y={tagTextY} fontSize={6} textAnchor="middle" fill="#F5F3EF" letterSpacing={0.6}>
          BUDGET · PASS
        </motion.text>
      </motion.g>

      {/* Lighthouse */}
      <Panel seg={lh} x={24} y={312} w={170} h={164} pal={pal}>
        <Micro x={36} y={330} fill={pal.soft}>
          Lighthouse · Mobile
        </Micro>
        <circle cx={109} cy={402} r={42} fill="none" stroke={pal.line} strokeWidth={6} />
        <motion.circle
          cx={109}
          cy={402}
          r={42}
          fill="none"
          stroke={pal.ink}
          strokeWidth={6}
          transform="rotate(-90 109 402)"
          style={{ pathLength: ringLen }}
        />
        <LiveText value={score} format={(v) => String(Math.round(v))} x={109} y={412} fontSize={28} fontWeight={300} letterSpacing={-1} textAnchor="middle" fill={pal.ink} />
        <Micro x={36} y={464} fill={pal.faint}>
          Median at launch
        </Micro>
      </Panel>

      {/* Build time */}
      <Panel seg={bt} x={206} y={312} w={170} h={164} pal={pal}>
        <Micro x={218} y={330} fill={pal.soft}>
          Build time
        </Micro>
        <LiveText value={minutes} format={fmtMinutes} x={218} y={384} fontSize={30} fontWeight={300} letterSpacing={-1.2} fill={pal.ink} />
        <Micro x={218} y={402} fill={pal.faint}>
          Every deploy
        </Micro>
        <rect x={218} y={428} width={146} height={6} fill={pal.line} />
        <motion.rect x={218} y={428} width={146} height={6} fill={pal.ink} style={{ scaleX: bar, originX: 0, transformBox: "fill-box" }} />
        <motion.g style={{ opacity: before }}>
          <Micro x={218} y={464} fill={pal.faint}>
            Before · an afternoon
          </Micro>
        </motion.g>
        <motion.g style={{ opacity: after }}>
          <Micro x={218} y={464} fill={pal.live}>
            Now · nine minutes
          </Micro>
        </motion.g>
      </Panel>

      {/* Deploy toast */}
      <motion.g style={{ opacity: toast, y: toastY }}>
        <rect x={192} y={256} width={172} height={28} fill={pal.ink} />
        <circle cx={206} cy={270} r={6} fill={pal.live} />
        <path d="M203 270 l2.2 2.2 l4 -4.4" fill="none" stroke="#F5F3EF" strokeWidth={1.3} />
        <text x={218} y={273} fontSize={7.5} fill={pal.inverse}>
          Deployed · 180 pages · 9 min
        </text>
      </motion.g>
    </Canvas>
  );
};
