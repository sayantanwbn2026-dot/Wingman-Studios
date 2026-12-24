import { animate, motion, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { Hand, LayoutGrid, Shuffle } from "lucide-react";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useContent } from "../../cms/content";
import { smallImage } from "../../cms/images";
import { usePreloaded } from "../../motion/stage";
import { SectionHead } from "../page/kit";

/* The studio wall: what's pinned above the long table this month. Polaroids,
   sticky notes, an index card, paint chips and a rubber stamp — all of it
   can be picked up and moved. "Tidy up" puts everything back, "Mess it up"
   throws it around; tapping a paint chip copies its colour. Everything on it
   comes from the CMS (About → The studio wall). */

type Kind = "photo" | "note" | "card" | "swatch" | "stamp";
type WallItem = { kind: string; text: string; image: string; color: string; x: number; y: number; rotate: number };
type Command = { type: "tidy" | "mess"; n: number };

/* Sizes per kind: one value for the width, one estimate for the height, so
   every item starts fully on the board at any screen size. */
const SIZE: Record<Kind, { w: string; h: string }> = {
  photo: { w: "clamp(100px, 21vw, 250px)", h: "calc(var(--w) * 1.25 + clamp(46px, 78px - 4vw, 62px))" },
  note: { w: "clamp(100px, 15vw, 180px)", h: "var(--w)" },
  card: { w: "clamp(150px, 22vw, 290px)", h: "calc(var(--w) * 0.7)" },
  swatch: { w: "clamp(68px, 8.5vw, 116px)", h: "calc(var(--w) + 46px)" },
  stamp: { w: "clamp(96px, 11vw, 150px)", h: "48px" },
};

type Spot = { x: number; y: number };

/* The places on the board are set for a wide screen. On a phone the same
   pieces would pile up and hide each other's words, so they are nudged apart,
   a little at a time, until each can be read: up and down for choice, since a
   phone's board is tall and narrow, and never off the board. Corners may still tuck under one another, as on a real
   wall. Gives back how far each piece moves from its set place. */
const TUCK = 2;
const AS_SET: Spot = { x: 0, y: 0 };
function untangle(board: HTMLElement): Spot[] {
  const W = board.clientWidth;
  const H = board.clientHeight;
  const all = ([...board.children] as HTMLElement[]).map((el) => ({
    x: el.offsetLeft,
    y: el.offsetTop,
    x0: el.offsetLeft,
    y0: el.offsetTop,
    w: el.offsetWidth,
    h: el.offsetHeight,
  }));
  if (W >= 640) return all.map(() => ({ x: 0, y: 0 }));
  for (let pass = 0; pass < 160; pass++) {
    let clear = true;
    for (let i = 0; i < all.length; i++)
      for (let j = i + 1; j < all.length; j++) {
        const a = all[i];
        const b = all[j];
        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) - TUCK;
        const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) - TUCK;
        if (ox <= 0 || oy <= 0) continue;
        clear = false;
        if (ox * 2.4 < oy) {
          const d = (a.x + a.w / 2 < b.x + b.w / 2 ? 1 : -1) * (ox / 2);
          a.x -= d;
          b.x += d;
        } else {
          const d = (a.y + a.h / 2 < b.y + b.h / 2 ? 1 : -1) * (oy / 2);
          a.y -= d;
          b.y += d;
        }
      }
    for (const a of all) {
      a.x = Math.max(8, Math.min(W - a.w - 8, a.x));
      a.y = Math.max(16, Math.min(H - a.h - 12, a.y));
    }
    if (clear) break;
  }
  return all.map((a) => ({ x: a.x - a.x0, y: a.y - a.y0 }));
}

const isDark = (hex: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b < 140;
};

const Pin: React.FC<{ className?: string }> = ({ className = "" }) => (
  <span aria-hidden="true" className={`absolute left-1/2 top-2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#2A2926] ${className}`}>
    <span className="absolute left-[3px] top-[2px] h-1 w-1 rounded-full bg-[#F5F3EF]/50" />
  </span>
);

/** "Project · moment": one line where it fits, two clean ones on a phone. */
const Caption: React.FC<{ text: string }> = ({ text }) => {
  const [name, ...rest] = text.split(" · ");
  if (!rest.length) return <span>{text}</span>;
  return (
    <span>
      <span className="max-[1199px]:block">{name}</span>
      <span className="max-[1199px]:sr-only"> · </span>
      <span className="max-[1199px]:block max-[1199px]:text-[#6E6B64]">{rest.join(" · ")}</span>
    </span>
  );
};

const Face: React.FC<{ item: WallItem; kind: Kind; copied: boolean; copiedLabel: string }> = ({ item, kind, copied, copiedLabel }) => {
  const color = item.color || "#ECE9E3";
  switch (kind) {
    case "photo":
      return (
        <div className="relative bg-[#F5F3EF] p-2 pb-0">
          <span aria-hidden="true" className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[-3deg] bg-[#DEDAD3]/75" />
          <div className="aspect-[4/5] w-full overflow-hidden bg-[#DEDAD3]">
            {item.image ? (
              <img src={smallImage(item.image)} alt={item.text} draggable={false} loading="lazy" decoding="async" className="h-full w-full select-none object-cover" />
            ) : null}
          </div>
          <p className="type-micro flex min-h-[38px] items-center py-2 text-[#2A2926] min-[810px]:py-0">
            <Caption text={item.text} />
          </p>
        </div>
      );
    case "note":
      return (
        <div className="relative flex aspect-square w-full items-center p-3 pt-5 min-[810px]:p-4 min-[810px]:pt-6" style={{ background: color, color: isDark(color) ? "#F5F3EF" : "#2A2926" }}>
          <Pin />
          <p className="whitespace-pre-line text-[13px] leading-[1.3] tracking-[-0.01em] min-[810px]:text-[17px]">{item.text}</p>
        </div>
      );
    case "card": {
      const [head, ...rest] = item.text.split("\n");
      return (
        <div
          className="relative w-full p-4 pt-3 text-[#2A2926]"
          style={{
            background: `repeating-linear-gradient(to bottom, transparent 0 21px, rgba(42,41,38,0.14) 21px 22px), ${color}`,
            backgroundPositionY: "8px",
          }}
        >
          <Pin className="bg-[#8E9A8B]" />
          <p className="type-micro border-b border-[#8E9A8B]/60 pb-1.5 pt-3 text-[#2A2926]">{head}</p>
          <p className="whitespace-pre-line pt-1 text-[12px] leading-[22px] min-[810px]:text-[14px]">{rest.join("\n")}</p>
        </div>
      );
    }
    case "swatch":
      return (
        <div className="w-full bg-[#F5F3EF] p-1.5 pb-0">
          <div className="relative aspect-square w-full" style={{ background: color }}>
            <span
              className={`type-micro absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${copied ? "opacity-100" : "opacity-0"}`}
              style={{ color: isDark(color) ? "#F5F3EF" : "#2A2926" }}
            >
              {copiedLabel}
            </span>
          </div>
          <div className="flex h-[40px] flex-col justify-center">
            <span className="type-micro leading-none text-[#2A2926]">{item.text}</span>
            <span className="pt-1 text-[11px] uppercase tabular-nums tracking-[0.06em] text-[#6E6B64]">{color}</span>
          </div>
        </div>
      );
    case "stamp":
      return (
        <div
          className="flex h-12 w-full items-center justify-center border-2 px-2 text-[11px] font-medium uppercase tracking-[0.2em] min-[810px]:text-[13px]"
          style={{ borderColor: color, color, outline: `1px solid ${color}`, outlineOffset: "3px", opacity: 0.92 }}
        >
          {item.text}
        </div>
      );
  }
};

const Item: React.FC<{
  item: WallItem;
  index: number;
  /** How far this screen size moves it from its set place. */
  home: Spot;
  board: React.RefObject<HTMLDivElement | null>;
  z: number;
  onLift: () => void;
  command: Command | null;
  shown: boolean;
  copiedLabel: string;
}> = ({ item, index, home, board, z, onLift, command, shown, copiedLabel }) => {
  const reduced = useReducedMotion();
  const kind = (["photo", "note", "card", "swatch", "stamp"].includes(item.kind) ? item.kind : "note") as Kind;
  const base = Number(item.rotate) || 0;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useMotionValue(base);
  const ref = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);

  useLayoutEffect(() => {
    x.set(home.x);
    y.set(home.y);
  }, [home, x, y]);

  // Tidy up / mess it up, sent down from the board.
  useEffect(() => {
    if (!command) return;
    const spring = { type: "spring" as const, stiffness: 160, damping: 20, mass: 0.9 };
    if (command.type === "tidy") {
      animate(x, home.x, spring);
      animate(y, home.y, spring);
      animate(rotate, base, spring);
      return;
    }
    const el = ref.current;
    const b = board.current?.getBoundingClientRect();
    if (!el || !b) return;
    const r = el.getBoundingClientRect();
    const left0 = r.left - x.get();
    const top0 = r.top - y.get();
    const rnd = (min: number, max: number) => min + Math.random() * Math.max(0, max - min);
    animate(x, rnd(b.left - left0 + 8, b.right - left0 - r.width - 8), { ...spring, delay: index * 0.025 });
    animate(y, rnd(b.top - top0 + 8, b.bottom - top0 - r.height - 8), { ...spring, delay: index * 0.025 });
    animate(rotate, rnd(-14, 14), { ...spring, delay: index * 0.025 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command]);

  const copy = () => {
    if (kind !== "swatch") return;
    const hex = item.color;
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1300);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(hex).then(done, done);
    else done();
  };

  const size = SIZE[kind];
  return (
    <motion.div
      ref={ref}
      drag
      dragConstraints={board}
      dragElastic={0.14}
      dragTransition={{ bounceStiffness: 260, bounceDamping: 22, power: 0.25 }}
      onPointerDown={onLift}
      onTap={copy}
      whileDrag={{ scale: 1.06, cursor: "grabbing", filter: "drop-shadow(0 18px 22px rgba(13,13,12,0.45))" }}
      initial={reduced ? false : { opacity: 0, scale: 1.18 }}
      animate={shown ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.18 }}
      transition={{ type: "spring", stiffness: 300, damping: 24, delay: reduced ? 0 : 0.08 + index * 0.07 }}
      role={kind === "swatch" ? "button" : undefined}
      tabIndex={kind === "swatch" ? 0 : -1}
      aria-label={kind === "swatch" ? `${item.text} ${item.color}` : undefined}
      onKeyDown={(e) => {
        if (kind === "swatch" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          copy();
        }
      }}
      className="absolute cursor-grab touch-none select-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#F5F3EF]"
      style={
        {
          x,
          y,
          rotate,
          zIndex: z,
          "--w": size.w,
          width: "var(--w)",
          left: `min(${Number(item.x) || 0}%, calc(100% - var(--w) - 8px))`,
          top: `min(${Number(item.y) || 0}%, calc(100% - ${size.h} - 8px))`,
        } as unknown as React.CSSProperties
      }
    >
      <Face item={item} kind={kind} copied={copied} copiedLabel={copiedLabel} />
    </motion.div>
  );
};

export const StudioWall: React.FC = () => {
  const { about } = useContent();
  const W = about.wall;
  const board = useRef<HTMLDivElement | null>(null);
  const inView = useInView(board, { once: true, amount: 0.25 });
  const ready = usePreloaded();
  const [order, setOrder] = useState<number[]>(() => W.items.map((_, i) => i));
  const [command, setCommand] = useState<Command | null>(null);

  const [homes, setHomes] = useState<Spot[]>([]);

  useEffect(() => setOrder(W.items.map((_, i) => i)), [W.items]);

  // Again when the board changes width (a phone turned on its side).
  useLayoutEffect(() => {
    const el = board.current;
    if (!el) return;
    let width = 0;
    const place = () => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      setHomes(untangle(el));
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [W.items]);

  if (!W.show || !W.items.length) return null;

  const lift = (i: number) => setOrder((o) => (o[o.length - 1] === i ? o : [...o.filter((n) => n !== i), i]));
  const send = (type: Command["type"]) => setCommand((c) => ({ type, n: (c?.n ?? 0) + 1 }));

  return (
    <section id="wall" aria-labelledby="wall-heading" className="section-pb editorial-gutter w-full bg-[#F5F3EF]">
      <SectionHead id="wall-heading" label={W.label} title={W.title} muted={W.muted} />

      <div className="flex items-center justify-between gap-4 pb-4">
        <span className="type-micro inline-flex items-center gap-2 text-[#6E6B64]">
          <Hand className="h-3.5 w-3.5" strokeWidth={1.5} />
          {W.hint}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => send("mess")}
            className="type-micro inline-flex min-h-[44px] cursor-pointer items-center gap-2 px-3 text-[#2A2926] transition-colors hover:bg-[#ECE9E3]"
          >
            <Shuffle className="h-3.5 w-3.5" strokeWidth={1.5} />
            {W.shuffleLabel}
          </button>
          <button
            type="button"
            onClick={() => send("tidy")}
            className="type-micro inline-flex min-h-[44px] cursor-pointer items-center gap-2 px-3 text-[#2A2926] transition-colors hover:bg-[#ECE9E3]"
          >
            <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.5} />
            {W.tidyLabel}
          </button>
        </div>
      </div>

      <div
        ref={board}
        role="region"
        aria-label={`${W.title} ${W.hint}`}
        className="relative h-[min(185vw,720px)] w-full overflow-hidden bg-[#1C1B19] min-[810px]:h-[680px] min-[1200px]:h-[760px]"
        style={{
          backgroundImage: "radial-gradient(rgba(245,243,239,0.09) 1px, transparent 1.2px)",
          backgroundSize: "22px 22px",
        }}
      >
        {W.items.map((item, i) => (
          <Item
            key={i}
            item={item}
            index={i}
            home={homes[i] ?? AS_SET}
            board={board}
            z={order.indexOf(i) + 1}
            onLift={() => lift(i)}
            command={command}
            shown={inView && ready}
            copiedLabel={W.copiedLabel}
          />
        ))}
      </div>
    </section>
  );
};
