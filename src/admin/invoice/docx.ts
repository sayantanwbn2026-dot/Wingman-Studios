import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeightRule,
  ImageRun,
  LineRuleType,
  Packer,
  PageNumber,
  Paragraph,
  TabStopType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlignTable,
  WidthType,
  type IBorderOptions,
  type IParagraphOptions,
  type IRunOptions,
} from "docx";
import { WING_PLANES } from "../../components/WingMark";
import { fontBytes } from "./fonts";
import { A4, INK, LINE, MUTED, PAPER, SAGE, SOFT, type Weight } from "./layout";
import { amount, daysBetween, documentName, fromLines, headline, inWords, longDate, payHeading, payRows, fromAbroad, rateText, senderOf, taxNote, termsText, toLines, totalsOf, type BillingProfile, type Invoice } from "./model";

/* The Word file: the same invoice built from ordinary paragraphs and tables,
   so every word stays editable. The typeface travels inside the file. */

const tw = (pt: number) => Math.round(pt * 20);
const col = (c: string) => c.slice(1);
const FACE: Record<Weight, string> = { 300: "Geist Light", 400: "Geist", 500: "Geist Medium" };
const W = A4.w - 80;

type Child = Paragraph | Table;
const NONE: IBorderOptions = { style: BorderStyle.NONE, size: 0, color: "auto" };
const BARE = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const hair = (color = LINE, size = 4): IBorderOptions => ({ style: BorderStyle.SINGLE, size, color: col(color) });
const INK_RULE = hair(INK, 6);

const run = (text: string, o: { size?: number; weight?: Weight; color?: string; caps?: boolean; track?: number; more?: IRunOptions } = {}) => {
  const size = o.size ?? 8.5;
  return new TextRun({
    text,
    font: FACE[o.weight ?? 400],
    size: Math.round(size * 2),
    color: col(o.color ?? SOFT),
    allCaps: o.caps,
    characterSpacing: o.track ? tw(o.track * size) : undefined,
    kern: 1,
    ...o.more,
  });
};
const micro = (text: string, color = SOFT) => run(text, { size: 6.5, weight: 500, color, caps: true, track: 0.06 });
const p = (children: (TextRun | ImageRun)[], o: { line?: number; before?: number; after?: number; right?: boolean; keep?: boolean } & Omit<IParagraphOptions, "children" | "spacing"> = {}) => {
  const { line = 12.8, before = 0, after = 0, right, keep, ...rest } = o;
  return new Paragraph({
    children,
    spacing: { line: tw(line), lineRule: LineRuleType.EXACT, before: tw(before), after: tw(after) },
    alignment: right ? AlignmentType.RIGHT : undefined,
    keepNext: keep,
    ...rest,
  });
};
const rich = (s: string, size = 8.5) =>
  s.split("**").map((part, i) => run(part, i % 2 ? { size, weight: 500, color: INK } : { size }));
const gap = (pt: number) => p([], { line: pt });

const cell = (children: Child[], width: number, o: { top?: IBorderOptions; bottom?: IBorderOptions; pad?: [number, number, number, number]; align?: (typeof VerticalAlignTable)[keyof typeof VerticalAlignTable] } = {}) => {
  const [t, r, b, l] = o.pad ?? [0, 0, 0, 0];
  return new TableCell({
    children: children.length ? children : [p([])],
    width: { size: tw(width), type: WidthType.DXA },
    margins: { top: tw(t), right: tw(r), bottom: tw(b), left: tw(l), marginUnitType: WidthType.DXA },
    borders: { top: o.top ?? NONE, bottom: o.bottom ?? NONE, left: NONE, right: NONE },
    verticalAlign: o.align,
  });
};
const table = (widths: number[], rows: TableRow[]) =>
  new Table({
    rows,
    columnWidths: widths.map(tw),
    width: { size: tw(widths.reduce((a, b) => a + b, 0)), type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    borders: BARE,
    margins: { top: 0, bottom: 0, left: 0, right: 0, marginUnitType: WidthType.DXA },
  });

/** The wing, drawn once as a picture for the header. */
async function wingPng(): Promise<Uint8Array> {
  const c = document.createElement("canvas");
  c.width = 572;
  c.height = 329;
  const g = c.getContext("2d")!;
  g.scale(0.5, 0.5);
  g.fillStyle = INK;
  for (const poly of WING_PLANES) {
    g.beginPath();
    poly.split(" ").forEach((xy, i) => {
      const [x, y] = xy.split(",").map(Number);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    g.closePath();
    g.fill();
  }
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
  return new Uint8Array(await blob!.arrayBuffer());
}

export async function invoiceDocx(inv: Invoice, profile: BillingProfile): Promise<Blob> {
  const d = inv.data;
  const from = senderOf(inv, profile);
  const sum = totalsOf(d, inv.currency, from);
  const money = (n: number) => amount(n, inv.currency);
  const name = documentName(inv, from);
  const [wing, light, regular, medium] = await Promise.all([wingPng(), fontBytes(300), fontBytes(400), fontBytes(500)]);
  const body: Child[] = [];

  /* Title */
  body.push(
    p([micro(headline(inv, sum.due), SAGE)], { after: 7 }),
    p([run(name, { size: 34, weight: 300, color: INK, track: -0.025 })], { line: 37 }),
    p([run(inv.number, { size: inv.number.length > 26 ? 24 : 34, weight: 300, color: MUTED, track: -0.025 })], { line: 37, after: 22 })
  );

  /* Key facts */
  const days = inv.due_on ? daysBetween(inv.issued_on, inv.due_on) : 0;
  const facts: [string, string][] = [
    ["Issued", longDate(inv.issued_on)],
    ["Due", inv.due_on && days > 0 ? `${longDate(inv.due_on)} · ${days} day${days === 1 ? "" : "s"}` : "On receipt"],
  ];
  if (d.project.trim()) facts.push(["Project", d.project.trim()]);
  if (d.reference.trim()) facts.push(["Reference", d.reference.trim()]);
  const one = (W - 30) / 4;
  const factW = facts.map((_, i) => (facts.length === 3 && i === 2 ? one * 2 + 10 : one));
  const widths = factW.flatMap((w, i) => (i ? [10, w] : [w]));
  const rest = W - widths.reduce((a, b) => a + b, 0);
  if (rest > 1) widths.push(rest);
  body.push(
    table(widths, [
      new TableRow({
        children: widths.map((w, i) => {
          const f = i % 2 ? undefined : facts[i / 2];
          return f ? cell([p([micro(f[0])], { line: 9, before: 3.5, after: 3 }), p([run(f[1], { weight: 500, color: INK })])], w, { top: INK_RULE }) : cell([], w);
        }),
      }),
    ]),
    gap(18)
  );

  /* From, billed to */
  const half = (W - 22) / 2;
  const party = (head: string, who: string, ls: string[]) =>
    cell([p([micro(head, SAGE)], { line: 9, after: 4 }), p([run(who, { weight: 500, color: INK })]), ...ls.map((l) => p([run(l)]))], half);
  body.push(
    table(
      [half, 22, half],
      [new TableRow({ children: [party("From", from.legalName || from.brand, fromLines(from)), cell([], 22), party("Billed to", d.to.name || "—", toLines(d.to))] })]
    ),
    gap(18)
  );

  /* What it's for */
  const items = d.items.map((it, i) => ({ it, total: sum.lines[i] })).filter((x) => x.it.title.trim() || x.it.detail.trim() || x.total);
  const withSac = items.some((x) => x.it.sac.trim());
  const cw = withSac ? [32, 0, 46, 38, 80, 84] : [32, 0, 38, 80, 84];
  cw[1] = W - cw.reduce((a, b) => a + b, 0);
  const rowOf = (cells: Child[][], head: boolean) =>
    new TableRow({
      tableHeader: head,
      cantSplit: true,
      children: cells.map((c, i) => cell(c, cw[i], { bottom: head ? INK_RULE : hair(), pad: head ? [0, 0, 5, 0] : [6, i === 1 ? 10 : 0, 6, 0] })),
    });
  const right = (t: TextRun, line = 12.8) => [p([t], { right: true, line })];
  const heads: [string, boolean][] = withSac
    ? [["No.", false], ["Description", false], ["SAC", false], ["Qty", true], ["Rate", true], ["Amount", true]]
    : [["No.", false], ["Description", false], ["Qty", true], ["Rate", true], ["Amount", true]];
  body.push(
    table(cw, [
      rowOf(
        heads.map(([h, r]) => [p([micro(h)], { line: 9, right: r })]),
        true
      ),
      ...items.map(({ it, total }, i) =>
        rowOf(
          [
            [p([run(String(i + 1).padStart(2, "0"), { size: 7 })])],
            [
              ...(it.title.trim() ? [p([run(it.title.trim(), { weight: 500, color: INK })])] : []),
              ...it.detail
                .trim()
                .split("\n")
                .filter((l) => l.trim())
                .map((l) => p([run(l)])),
            ],
            ...(withSac ? [[p([run(it.sac.trim())])]] : []),
            right(run(rateText(it.qty))),
            right(run(money(it.rate))),
            right(run(money(total), { weight: 500, color: INK })),
          ],
          false
        )
      ),
    ]),
    gap(22)
  );

  /* How to pay, and the sum */
  const abroad = fromAbroad(inv);
  const pay = payRows(from, abroad);
  const rows: [string, string][] = [["Subtotal", money(sum.subtotal)]];
  if (sum.discount) rows.push([d.discount.kind === "percent" ? `Discount ${rateText(d.discount.value)}%` : "Discount", money(-sum.discount)]);
  if (sum.discount && sum.taxes.length) rows.push(["Taxable value", money(sum.taxable)]);
  sum.taxes.forEach((t) => rows.push([t.label, money(t.amount)]));
  if (sum.roundOff) rows.push(["Round off", money(sum.roundOff)]);
  if (sum.received) rows.push(["Total", money(sum.total)], ["Already received", money(-sum.received)]);
  const line = (cells: Child[][], ws: number[]) => new TableRow({ cantSplit: true, height: { value: tw(23), rule: HeightRule.ATLEAST }, children: cells.map((c, i) => cell(c, ws[i], { bottom: hair(), align: VerticalAlignTable.CENTER })) });
  const left: Child[] = pay.length
    ? [
        p([micro(payHeading(from, abroad), SAGE)], { line: 9, after: 4 }),
        table(
          [80, 196],
          pay.map((r) => line([[p([micro(r.label)], { line: 9 })], [p([run(r.value.trim(), { color: INK })])]], [80, 196]))
        ),
        gap(4),
      ]
    : [];
  // As in the PDF: a short note tucks in under the bank details.
  const note = d.note.trim();
  const noteRows = note.split("\n").reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 62)), 0);
  const tucked = !!note && (pay.length ? 12 + pay.length * 23 : 0) + 40 + noteRows * 12.8 <= (rows.length > 1 ? rows.length : 0) * 23 + 56;
  if (tucked) left.push(p([micro("Note")], { line: 9, before: 10, after: 5 }), ...note.split("\n").map((l) => p(rich(l))));
  const sums: Child[] = [
    ...(rows.length > 1
      ? [
          table(
            [96, 104],
            rows.map(([k, v]) => line([[p([run(k)])], right(run(v, { color: INK }))], [96, 104]))
          ),
        ]
      : []),
    p([micro(inv.status === "paid" ? "Paid in full" : sum.received ? "Balance due" : "Total due")], { line: 9, before: rows.length > 1 ? 9 : 0, after: 2 }),
    p([run(money(sum.due), { size: money(sum.due).length > 17 ? 17 : 22, weight: 300, color: INK, track: -0.02 })], { line: 27 }),
    p([run(inWords(sum.due, inv.currency), { size: 7.5 })], { line: 10.5 }),
  ];
  const middle = W - 276 - 200.4;
  body.push(table([276, middle, 200.4], [new TableRow({ cantSplit: true, children: [cell(left, 276), cell([], middle), cell(sums, 200.4)] })]), gap(16));

  /* A note; then the terms and tax lines, with the signature beside them */
  if (note && !tucked) {
    body.push(p([micro("Note")], { line: 9, after: 5, keep: true, border: { top: { ...INK_RULE, space: 6 } } }));
    note.split("\n").forEach((l, i, a) => body.push(p(rich(l), { after: i === a.length - 1 ? 16 : 0 })));
  }
  const terms = inv.status === "void" ? "" : termsText(inv, from).trim();
  const tax = taxNote(inv, from);
  const words: Child[] = [];
  if (terms) words.push(p([micro("Payment terms")], { line: 9, after: 5 }), ...terms.split("\n").map((l) => p(rich(l))));
  if (tax) words.push(...(terms ? [] : [p([micro("Tax")], { line: 9, after: 5 })]), p([run(tax, { size: 7.5 })], { line: 10.5, before: 5 }));
  if (d.signature) {
    const sig = from.signatory.trim();
    const sign: Child[] = [
      p([micro(`For ${from.legalName || from.brand}`, SAGE)], { line: 9, after: 38, keep: true }),
      p([...(sig ? [run(sig, { weight: 500, color: INK }), new TextRun({ text: "\t" })] : []), micro("Authorised signatory")], {
        border: { top: { ...hair(), space: 5 } },
        tabStops: [{ type: TabStopType.RIGHT, position: tw(200) }],
      }),
    ];
    const o = { top: INK_RULE, pad: [6, 0, 0, 0] as [number, number, number, number] };
    body.push(table([276, middle, 200.4], [new TableRow({ cantSplit: true, children: [cell(words, 276, o), cell([], middle, o), cell(sign, 200.4, o)] })]));
  } else if (words.length) {
    body.push(table([W], [new TableRow({ children: [cell(words, W, { top: INK_RULE, pad: [6, 0, 0, 0] })] })]));
  }
  // Word needs a paragraph after a table; keep it from adding a page.
  body.push(gap(1));

  const doc = new Document({
    title: `${name} ${inv.number}`,
    creator: from.legalName || from.brand,
    subject: [d.to.name, d.project].filter(Boolean).join(" — "),
    background: from.paper === "white" ? undefined : { color: col(PAPER) },
    fonts: [
      { name: FACE[300], data: new Uint8Array(light) as unknown as Buffer },
      { name: FACE[400], data: new Uint8Array(regular) as unknown as Buffer },
      { name: FACE[500], data: new Uint8Array(medium) as unknown as Buffer },
    ],
    styles: { default: { document: { run: { font: FACE[400], size: 17, color: col(SOFT), language: { value: "en-IN" } } } } },
    sections: [
      {
        properties: { page: { size: { width: tw(A4.w), height: tw(A4.h) }, margin: { top: tw(72), bottom: tw(62), left: tw(40), right: tw(40), header: tw(28), footer: tw(24) } } },
        headers: {
          default: new Header({
            children: [
              p(
                [
                  new ImageRun({ type: "png", data: wing, transformation: { width: 20.8, height: 12 }, altText: { name: "Wingman", title: from.brand, description: `${from.brand} logo` } }),
                  run(`  ${from.brand || from.legalName}`, { size: 9.5, color: INK, caps: true, track: -0.02 }),
                  new TextRun({ text: "\t" }),
                  micro(`(${name})`, SAGE),
                  new TextRun({ text: "\t" }),
                  run("", { size: 6.5, weight: 500, color: INK, track: 0.06, more: { children: [PageNumber.CURRENT, " / ", PageNumber.TOTAL_PAGES] } }),
                ],
                {
                  tabStops: [
                    { type: TabStopType.CENTER, position: tw(W / 2) },
                    { type: TabStopType.RIGHT, position: tw(W) },
                  ],
                }
              ),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              p([micro([from.brand, from.email, from.country].filter((x) => x.trim()).join(" · ")), new TextRun({ text: "\t" }), micro("Thank you for your business")], {
                line: 9,
                border: { top: { ...hair(), space: 8 } },
                tabStops: [{ type: TabStopType.RIGHT, position: tw(W) }],
              }),
            ],
          }),
        },
        children: body,
      },
    ],
  });
  return Packer.toBlob(doc);
}
