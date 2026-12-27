import {
  amount,
  documentName,
  fromAbroad,
  fromLines,
  headline,
  inWords,
  longDate,
  payHeading,
  payRows,
  rateText,
  senderOf,
  taxNote,
  termsText,
  toLines,
  totalsOf,
  type BillingProfile,
  type Invoice,
} from "./model";

/* The invoice on A4, drawn once: this works out where every word and line
   goes, and the live preview (SVG) and the PDF both just draw the result — so
   what's on screen is the file. It follows the studio's Figma documents
   (Agency documents → Invoice). Units are points; y is the text baseline. */

export const A4 = { w: 595.28, h: 841.89 };
const L = 40;
const R = A4.w - 40;
const W = R - L;
const TOP = 66;
const BOTTOM = A4.h - 62;

export const INK = "#2A2926";
export const SOFT = "#6E6B64";
export const MUTED = "#8A867E";
export const LINE = "#DEDAD3";
export const SAGE = "#52694F";
export const PAPER = "#F5F3EF";

export type Weight = 300 | 400 | 500;
export interface Style {
  size: number;
  weight: Weight;
  /** Letter-spacing in em. */
  track?: number;
}
export type Mark =
  | { t: "text"; x: number; y: number; s: string; style: Style; color: string; align?: "end"; tnum?: boolean }
  | { t: "rule"; x: number; y: number; w: number; h: number; color: string }
  | { t: "wing"; x: number; y: number; w: number; color: string };
export type Sheet = Mark[];
export type Measure = (s: string, style: Style) => number;

export const MICRO: Style = { size: 6.5, weight: 500, track: 0.06 };
export const BODY: Style = { size: 8.5, weight: 400 };
export const STRONG: Style = { size: 8.5, weight: 500 };
export const SMALL: Style = { size: 7.5, weight: 400 };
const TITLE: Style = { size: 34, weight: 300, track: -0.025 };
const FIGURE: Style = { size: 22, weight: 300, track: -0.02 };
const LEAD = 12.8; // body line height

type Run = { s: string; style: Style; color: string };

/** Wraps a paragraph (with **strong** parts) to a width. */
function wrap(text: string, width: number, base: Style, color: string, measure: Measure): Run[][] {
  const out: Run[][] = [];
  for (const para of text.split("\n")) {
    let line: Run[] = [];
    let x = 0;
    const flush = () => {
      if (line.length) line[line.length - 1].s = line[line.length - 1].s.replace(/ +$/, "");
      out.push(line);
      line = [];
      x = 0;
    };
    para.split("**").forEach((part, i) => {
      const style = i % 2 ? { ...base, weight: 500 as Weight } : base;
      const c = i % 2 ? INK : color;
      for (let word of part.match(/\S+\s*|\s+/g) ?? []) {
        // A word longer than the line (a web address) breaks where it has to.
        while (measure(word.trimEnd(), style) > width) {
          if (line.length) flush();
          let n = word.length;
          while (n > 1 && measure(word.slice(0, n), style) > width) n--;
          // …after a dot, slash, @ or hyphen when there's one near.
          const soft = word.slice(0, n).search(/[/@._?&=-][^/@._?&=-]*$/) + 1;
          if (soft > n * 0.5) n = soft;
          line.push({ s: word.slice(0, n), style, color: c });
          flush();
          word = word.slice(n);
        }
        if (x + measure(word.trimEnd(), style) > width && line.length) flush();
        if (!line.length && !word.trim()) continue;
        const last = line[line.length - 1];
        if (last && last.style.weight === style.weight && last.color === c) last.s += word;
        else line.push({ s: word, style, color: c });
        x += measure(word, style);
      }
    });
    flush();
  }
  while (out.length && !out[out.length - 1].length) out.pop();
  return out;
}

/** Shrinks a figure until it fits its column. */
const fit = (s: string, style: Style, width: number, measure: Measure): Style => {
  const w = measure(s, style);
  return w > width ? { ...style, size: Math.max(4, (style.size * width) / w) } : style;
};

export function layoutInvoice(inv: Invoice, profile: BillingProfile, measure: Measure): Sheet[] {
  const d = inv.data;
  const from = senderOf(inv, profile);
  const sum = totalsOf(d, inv.currency, from);
  const money = (n: number) => amount(n, inv.currency);
  const name = documentName(inv, from);

  const sheets: Sheet[] = [];
  let sheet: Sheet = [];
  let y = 0;

  const text = (x: number, at: number, s: string, style: Style, color: string, more: Partial<Extract<Mark, { t: "text" }>> = {}) => {
    if (s) sheet.push({ t: "text", x, y: at, s, style, color, ...more });
  };
  const micro = (x: number, at: number, s: string, color = SOFT, more = {}) => text(x, at, s.toUpperCase(), MICRO, color, more);
  const rule = (x: number, at: number, w: number, color = LINE, h = 0.5) => sheet.push({ t: "rule", x, y: at, w, h, color });
  const runs = (x: number, at: number, line: Run[]) => {
    for (const r of line) {
      text(x, at, r.s, r.style, r.color);
      x += measure(r.s, r.style);
    }
  };
  const para = (x: number, at: number, s: string, width: number, style: Style, color: string, lead = LEAD) => {
    const ls = wrap(s, width, style, color, measure);
    ls.forEach((l, i) => runs(x, at + i * lead, l));
    return ls.length * lead;
  };

  const newSheet = () => {
    sheet = [];
    sheets.push(sheet);
    sheet.push({ t: "wing", x: L, y: 30, w: 15.6, color: INK });
    text(L + 19, 37.6, (from.brand || from.legalName).toUpperCase(), { size: 9.6, weight: 400, track: -0.02 }, INK);
    const label = `(${name})`.toUpperCase();
    micro((A4.w - measure(label, MICRO)) / 2, 36.8, label, SAGE);
    y = TOP;
    if (sheets.length > 1) {
      micro(L, y + 11, `${name} ${inv.number} — continued`, SAGE);
      y += 34;
    }
  };
  /** Starts a new page if `h` more points won't fit on this one. */
  const need = (h: number, onBreak?: () => void) => {
    if (y + h <= BOTTOM) return;
    newSheet();
    onBreak?.();
  };

  newSheet();

  /* Title */
  micro(L, y + 13, headline(inv, sum.due), SAGE);
  // Round and straight letters start at different points; both sit on the edge.
  text(L - (name.startsWith("T") ? 0.4 : 1.8), y + 55, name, TITLE, INK);
  text(L - 0.4, y + 92, inv.number, fit(inv.number, TITLE, W, measure), MUTED);
  y += 122;

  /* Key facts */
  const days = inv.due_on ? Math.max(0, Math.round((Date.parse(inv.due_on) - Date.parse(inv.issued_on)) / 864e5)) : null;
  const facts: [string, string][] = [
    ["Issued", longDate(inv.issued_on)],
    ["Due", inv.due_on ? (days ? `${longDate(inv.due_on)} · ${days} day${days === 1 ? "" : "s"}` : "On receipt") : "On receipt"],
  ];
  if (d.project.trim()) facts.push(["Project", d.project.trim()]);
  if (d.reference.trim()) facts.push(["Reference", d.reference.trim()]);
  const gap = 10;
  const colW = (W - gap * 3) / 4;
  let tallest = 0;
  facts.forEach(([k, v], i) => {
    const x = L + i * (colW + gap);
    // With three facts, the project gets the room of two.
    const w = facts.length === 3 && i === 2 ? colW * 2 + gap : colW;
    rule(x, y, w, INK, 0.75);
    micro(x, y + 10.5, k);
    tallest = Math.max(tallest, para(x, y + 25, v, w - 4, STRONG, INK));
  });
  y += 25 + tallest + 16;

  /* From, billed to */
  const half = (W - 22) / 2;
  const right = L + half + 22;
  const party = (x: number, head: string, who: string, ls: string[]) => {
    micro(x, y, head, SAGE);
    let h = 17.5;
    h += para(x, y + h, who, half - 6, STRONG, INK);
    for (const l of ls) h += para(x, y + h, l, half - 6, BODY, SOFT);
    return h;
  };
  y += Math.max(party(L, "From", from.legalName || from.brand, fromLines(from)), party(right, "Billed to", d.to.name || "—", toLines(d.to))) + 13;

  /* What it's for */
  const items = d.items.map((it, i) => ({ it, total: sum.lines[i] })).filter((x) => x.it.title.trim() || x.it.detail.trim() || x.total);
  const withSac = items.some((x) => x.it.sac.trim());
  const amountW = 76;
  const cols = { no: L, desc: L + 32, sac: 307, qty: 389, rate: R - amountW - 10 };
  const descW = (withSac ? cols.sac : cols.qty - 34) - cols.desc - 12;
  const head = () => {
    micro(cols.no, y, "No.");
    micro(cols.desc, y, "Description");
    if (withSac) micro(cols.sac, y, "SAC");
    micro(cols.qty, y, "Qty", SOFT, { align: "end" });
    micro(cols.rate, y, "Rate", SOFT, { align: "end" });
    micro(R, y, "Amount", SOFT, { align: "end" });
    rule(L, y + 8, W, INK, 0.75);
    y += 8.75;
  };
  need(60);
  head();
  items.forEach(({ it, total }, i) => {
    const title = wrap(it.title.trim(), descW, STRONG, INK, measure);
    const detail = wrap(it.detail.trim(), descW, BODY, SOFT, measure);
    const all = [...title, ...detail];
    // Long descriptions carry on over the page rather than leave a gap.
    const room = Math.min(all.length, 3) * LEAD + 14;
    need(room, head);
    const at = y + 17;
    text(cols.no, at, String(i + 1).padStart(2, "0"), { ...BODY, size: 7 }, SOFT, { tnum: true });
    if (withSac) text(cols.sac, at, it.sac.trim(), BODY, SOFT, { tnum: true });
    const qty = rateText(it.qty);
    text(cols.qty, at, qty, fit(qty, BODY, 34, measure), SOFT, { align: "end", tnum: true });
    const rate = money(it.rate);
    text(cols.rate, at, rate, fit(rate, BODY, cols.rate - cols.qty - 8, measure), SOFT, { align: "end", tnum: true });
    const line = money(total);
    text(R, at, line, fit(line, STRONG, amountW, measure), INK, { align: "end", tnum: true });
    y += 17;
    all.forEach((l) => {
      if (y > BOTTOM - 6) {
        newSheet();
        head();
        y += 17;
      }
      runs(cols.desc, y, l);
      y += LEAD;
    });
    if (!all.length) y += LEAD;
    y += -LEAD + 10;
    rule(L, y, W);
  });

  /* How to pay, and the sum */
  const abroad = fromAbroad(inv);
  const pay = payRows(from, abroad);
  const sumX = 355;
  const sumW = R - sumX;
  const rows: [string, string][] = [["Subtotal", money(sum.subtotal)]];
  if (sum.discount) rows.push([d.discount.kind === "percent" ? `Discount ${rateText(d.discount.value)}%` : "Discount", money(-sum.discount)]);
  if (sum.discount && sum.taxes.length) rows.push(["Taxable value", money(sum.taxable)]);
  sum.taxes.forEach((t) => rows.push([t.label, money(t.amount)]));
  if (sum.roundOff) rows.push(["Round off", money(sum.roundOff)]);
  if (sum.received) rows.push(["Total", money(sum.total)], ["Already received", money(-sum.received)]);
  // One plain line adds nothing over the total itself.
  const shown = rows.length > 1 ? rows : [];
  const words = wrap(inWords(sum.due, inv.currency), sumW, SMALL, SOFT, measure);
  const ROW = 23;
  const sumH = shown.length * ROW + 44 + words.length * 10.5;
  const bankH = pay.length ? 12 + pay.length * ROW : 0;
  // A short note goes under the bank details when the sum leaves room there.
  const note = wrap(d.note.trim(), 276, BODY, SOFT, measure);
  const tucked = note.length > 0 && bankH + 40 + note.length * LEAD <= sumH;
  const payH = tucked ? bankH + 40 + note.length * LEAD : bankH;
  y += 25;
  need(Math.max(sumH, payH) + 6);
  const block = y;

  if (pay.length) {
    micro(L, block, payHeading(from, abroad), SAGE);
    pay.forEach((p, i) => {
      const at = block + 12 + i * ROW;
      micro(L, at + 11, p.label);
      text(L + 80, at + 11.4, p.value.trim(), fit(p.value.trim(), BODY, 196, measure), INK);
      rule(L, at + ROW - 4, 276);
    });
  }
  let sy = block + (shown.length ? 0 : -4);
  shown.forEach(([k, v]) => {
    text(sumX, sy + 8, k, BODY, SOFT);
    text(R, sy + 8, v, fit(v, BODY, 110, measure), INK, { align: "end", tnum: true });
    rule(sumX, sy + ROW - 7.5, sumW);
    sy += ROW;
  });
  const settled = inv.status === "paid";
  micro(sumX, sy + 8, settled ? "Paid in full" : sum.received ? "Balance due" : "Total due");
  const figure = money(sum.due);
  text(sumX - 0.8, sy + 32, figure, fit(figure, FIGURE, sumW, measure), INK);
  words.forEach((l, i) => runs(sumX, sy + 46 + i * 10.5, l));
  if (tucked) {
    micro(L, block + bankH + 18, "Note");
    note.forEach((l, i) => runs(L, block + bankH + 34 + i * LEAD, l));
  }
  y = Math.max(block + payH, sy + 46 + words.length * 10.5) + 14;

  /* A note; then the terms and tax lines, with the signature beside them */
  const flow = (ls: Run[][], lead: number) =>
    ls.forEach((l) => {
      if (y > BOTTOM) newSheet();
      runs(L, y, l);
      y += lead;
    });
  if (note.length && !tucked) {
    const ls = wrap(d.note.trim(), W - 6, BODY, SOFT, measure);
    need(Math.min(ls.length, 4) * LEAD + 30);
    rule(L, y, W, INK, 0.75);
    micro(L, y + 13, "Note");
    y += 30;
    flow(ls, LEAD);
    y += 6;
  }
  const beside = d.signature ? 276 : W - 6;
  const terms = wrap(inv.status === "void" ? "" : termsText(inv, from).trim(), beside, BODY, SOFT, measure);
  const tax = wrap(taxNote(inv, from), beside, SMALL, SOFT, measure);
  if (terms.length || tax.length || d.signature) {
    need(Math.max(26 + terms.length * LEAD + tax.length * 10.5, d.signature ? 76 : 0));
    rule(L, y, W, INK, 0.75);
    if (d.signature) {
      const sig = from.signatory.trim();
      micro(sumX, y + 13, `For ${from.legalName || from.brand}`, SAGE);
      rule(sumX, y + 58, sumW);
      if (sig) text(sumX, y + 70.4, sig, fit(sig, STRONG, 110, measure), INK);
      micro(sig ? R : sumX, y + 70, "Authorised signatory", SOFT, sig ? { align: "end" } : {});
    }
    micro(L, y + 13, terms.length ? "Payment terms" : tax.length ? "Tax" : "");
    y += 30;
    flow(terms, LEAD);
    if (terms.length) y += 5;
    flow(tax, 10.5);
  }

  /* Page numbers and footers, now the count is known */
  const n = String(sheets.length).padStart(2, "0");
  sheets.forEach((s, i) => {
    sheet = s;
    micro(R, 36.8, `${String(i + 1).padStart(2, "0")} / ${n}`, INK, { align: "end" });
    rule(L, A4.h - 43, W);
    micro(L, A4.h - 28.5, [from.brand, from.email, from.country].filter((x) => x.trim()).join(" · "));
    micro(R, A4.h - 28.5, i === sheets.length - 1 ? "Thank you for your business" : `${name} ${inv.number}`, SOFT, { align: "end" });
  });
  return sheets;
}
