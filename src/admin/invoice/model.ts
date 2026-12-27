/* What an invoice is, and every sum on it. The preview, the PDF and the Word
   file all read their figures from here, so they can never disagree. */

export const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED"] as const;

/** GST state codes: the first two digits of a GSTIN. */
export const STATES: [string, string][] = [
  ["01", "Jammu & Kashmir"],
  ["02", "Himachal Pradesh"],
  ["03", "Punjab"],
  ["04", "Chandigarh"],
  ["05", "Uttarakhand"],
  ["06", "Haryana"],
  ["07", "Delhi"],
  ["08", "Rajasthan"],
  ["09", "Uttar Pradesh"],
  ["10", "Bihar"],
  ["11", "Sikkim"],
  ["12", "Arunachal Pradesh"],
  ["13", "Nagaland"],
  ["14", "Manipur"],
  ["15", "Mizoram"],
  ["16", "Tripura"],
  ["17", "Meghalaya"],
  ["18", "Assam"],
  ["19", "West Bengal"],
  ["20", "Jharkhand"],
  ["21", "Odisha"],
  ["22", "Chhattisgarh"],
  ["23", "Madhya Pradesh"],
  ["24", "Gujarat"],
  ["26", "Dadra & Nagar Haveli and Daman & Diu"],
  ["27", "Maharashtra"],
  ["29", "Karnataka"],
  ["30", "Goa"],
  ["31", "Lakshadweep"],
  ["32", "Kerala"],
  ["33", "Tamil Nadu"],
  ["34", "Puducherry"],
  ["35", "Andaman & Nicobar Islands"],
  ["36", "Telangana"],
  ["37", "Andhra Pradesh"],
  ["38", "Ladakh"],
];
export const stateName = (code: string) => STATES.find(([c]) => c === code)?.[1] ?? "";
/** Union territories without their own legislature charge UTGST, not SGST. */
const UTGST = ["04", "26", "31", "35", "38"];

export type TaxMode = "none" | "intra" | "inter" | "export";
export const TAX_MODES: { id: TaxMode; label: string; help: string }[] = [
  { id: "none", label: "No GST", help: "The studio isn't registered for GST, or the supply isn't taxable." },
  { id: "intra", label: "CGST + SGST — same state", help: "The client is in the studio's own state." },
  { id: "inter", label: "IGST — another state", help: "The client is in a different Indian state." },
  { id: "export", label: "Export — 0%", help: "The client is outside India." },
];

/** The studio's own details, kept once and used by every invoice. */
export interface BillingProfile {
  brand: string;
  legalName: string;
  address: string;
  state: string;
  country: string;
  email: string;
  phone: string;
  gstin: string;
  pan: string;
  lut: string;
  accountName: string;
  bank: string;
  accountNo: string;
  ifsc: string;
  swift: string;
  upi: string;
  prefix: string;
  dueDays: number;
  gstRate: number;
  sac: string;
  terms: string;
  signatory: string;
  paper: "warm" | "white";
}

export const DEFAULT_TERMS =
  "{due}. Please quote {number} as the payment reference. Overdue amounts carry interest of 1.5% a month, and work may pause after 14 days (agreement, section 04). Questions about this invoice: {email}.";

export const EMPTY_PROFILE: BillingProfile = {
  brand: "Wingman Studio",
  legalName: "Wingman Studio",
  address: "",
  state: "",
  country: "India",
  email: "hello@wingman.studio",
  phone: "",
  gstin: "",
  pan: "",
  lut: "",
  accountName: "",
  bank: "",
  accountNo: "",
  ifsc: "",
  swift: "",
  upi: "",
  prefix: "WS",
  dueDays: 7,
  gstRate: 18,
  sac: "",
  terms: DEFAULT_TERMS,
  signatory: "",
  paper: "warm",
};

export interface InvoiceItem {
  title: string;
  detail: string;
  sac: string;
  qty: number;
  rate: number;
}

export interface InvoiceData {
  /** The studio's details, fixed when the invoice is sent. Until then the
   *  draft follows Billing details. */
  from: BillingProfile | null;
  to: { name: string; attn: string; address: string; state: string; country: string; gstin: string; email: string };
  project: string;
  reference: string;
  items: InvoiceItem[];
  discount: { kind: "percent" | "amount"; value: number };
  tax: TaxMode;
  gstRate: number;
  received: number;
  round: boolean;
  note: string;
  terms: string;
  signature: boolean;
}

export type InvoiceStatus = "draft" | "sent" | "paid" | "void";

export interface Invoice {
  id: string;
  created_at: string;
  updated_at: string;
  client_project_id: string | null;
  number: string;
  status: InvoiceStatus;
  issued_on: string;
  due_on: string | null;
  paid_on: string | null;
  client: string;
  currency: string;
  total: number;
  data: InvoiceData;
}

/* Dates ------------------------------------------------------------------- */
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Today where the studio is, not in UTC. */
export const todayIso = () => iso(new Date());
const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};
export const addDays = (s: string, n: number) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const daysBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 864e5);
export const longDate = (s: string | null | undefined) => (s ? parse(s).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "");

/* Numbering --------------------------------------------------------------- */
/** The Indian financial year (April–March) of a date, as "26-27". */
export const financialYear = (s: string) => {
  const d = parse(s);
  const y = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
  return `${String(y % 100).padStart(2, "0")}-${String((y + 1) % 100).padStart(2, "0")}`;
};
/** The next number in this financial year's series: WS/26-27/001, 002, … */
export function nextNumber(prefix: string, issuedOn: string, taken: string[]) {
  const head = `${prefix.trim() || "WS"}/${financialYear(issuedOn)}/`;
  const last = taken.filter((n) => n.startsWith(head)).reduce((n, x) => Math.max(n, parseInt(x.slice(head.length), 10) || 0), 0);
  return `${head}${String(last + 1).padStart(3, "0")}`;
}

/* Tax --------------------------------------------------------------------- */
const isIndia = (country: string) => !country.trim() || /^(india|bharat|in|ind)$/i.test(country.trim());
export const stateOf = (p: { state: string; gstin: string }) => p.state || (/^\d{2}/.test(p.gstin) ? p.gstin.slice(0, 2) : "");

/** Which GST applies, from where the studio and the client are. */
export function suggestTax(from: BillingProfile, to: InvoiceData["to"]): TaxMode {
  if (!from.gstin.trim()) return "none";
  if (!isIndia(to.country)) return "export";
  const a = stateOf(from);
  const b = stateOf(to);
  return a && b && a !== b ? "inter" : "intra";
}

/** GSTIN: state, PAN, entity, Z, check character. The last one is worked out
 *  from the rest, so a mistyped number is caught here, not by the client. */
export function gstinProblem(value: string): string | null {
  const v = value.trim().toUpperCase();
  if (!v) return null;
  if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v)) return "A GSTIN has 15 characters, like 29ABCDE1234F1Z5.";
  const set = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const n = set.indexOf(v[i]) * (i % 2 ? 2 : 1);
    sum += Math.floor(n / 36) + (n % 36);
  }
  return set[(36 - (sum % 36)) % 36] === v[14] ? null : "This GSTIN doesn't add up — check it for a typing mistake.";
}

/* Sums (in paise/cents, so nothing drifts) --------------------------------- */
/** Rounds half away from zero, on the decimal the person typed. */
const cents = (n: number) => {
  const v = Number(n) || 0;
  return Math.sign(v) * Math.round(Number(`${Math.abs(v).toFixed(8)}e2`));
};

export interface Totals {
  lines: number[];
  subtotal: number;
  discount: number;
  taxable: number;
  taxes: { label: string; amount: number }[];
  roundOff: number;
  total: number;
  received: number;
  due: number;
}

export const rateText = (n: number) => String(Number((Number(n) || 0).toFixed(3)));

export function totalsOf(d: InvoiceData, currency: string, from: BillingProfile): Totals {
  const lines = d.items.map((i) => cents((Number(i.qty) || 0) * (Number(i.rate) || 0)));
  const subtotal = lines.reduce((n, x) => n + x, 0);
  const off = d.discount.kind === "percent" ? Math.round((subtotal * Math.min(100, Math.max(0, Number(d.discount.value) || 0))) / 100) : cents(d.discount.value);
  const discount = Math.min(Math.max(0, off), Math.max(0, subtotal));
  const taxable = subtotal - discount;
  const rate = Math.max(0, Number(d.gstRate) || 0);
  const part = (r: number) => Math.round((taxable * r) / 100);
  const second = UTGST.includes(stateOf(d.to) || stateOf(from)) ? "UTGST" : "SGST";
  const taxes =
    d.tax === "intra"
      ? [
          { label: `CGST ${rateText(rate / 2)}%`, amount: part(rate / 2) },
          { label: `${second} ${rateText(rate / 2)}%`, amount: part(rate / 2) },
        ]
      : d.tax === "inter"
        ? [{ label: `IGST ${rateText(rate)}%`, amount: part(rate) }]
        : d.tax === "export"
          ? [{ label: "IGST 0% (export)", amount: 0 }]
          : [];
  const exact = taxable + taxes.reduce((n, t) => n + t.amount, 0);
  const total = d.round && currency === "INR" ? Math.round(exact / 100) * 100 : exact;
  const received = Math.min(Math.max(0, cents(d.received)), total);
  const c = (n: number) => n / 100;
  return {
    lines: lines.map(c),
    subtotal: c(subtotal),
    discount: c(discount),
    taxable: c(taxable),
    taxes: taxes.map((t) => ({ ...t, amount: c(t.amount) })),
    roundOff: c(total - exact),
    total: c(total),
    received: c(received),
    due: c(total - received),
  };
}

/** ₹2,95,000.00 — grouped the Indian way for rupees. */
export const amount = (n: number, currency: string) => {
  const s = new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(n));
  return `${n < 0 ? "−" : ""}${s.replace(/\u00a0/g, " ")}`;
};

/* Amount in words ---------------------------------------------------------- */
const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const under100 = (n: number) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? `-${ONES[n % 10]}` : ""}`);
const under1000 = (n: number): string => [n >= 100 ? `${ONES[Math.floor(n / 100)]} hundred` : "", n % 100 ? under100(n % 100) : ""].filter(Boolean).join(" ");

function indian(n: number): string {
  if (!n) return "zero";
  const crore = Math.floor(n / 1e7);
  const lakh = Math.floor(n / 1e5) % 100;
  const thousand = Math.floor(n / 1e3) % 100;
  return [crore ? `${indian(crore)} crore` : "", lakh ? `${under100(lakh)} lakh` : "", thousand ? `${under100(thousand)} thousand` : "", n % 1000 ? under1000(n % 1000) : ""].filter(Boolean).join(" ");
}
function western(n: number): string {
  if (!n) return "zero";
  const out: string[] = [];
  for (const [size, name] of [
    [1e9, "billion"],
    [1e6, "million"],
    [1e3, "thousand"],
    [1, ""],
  ] as [number, string][]) {
    const part = Math.floor(n / size) % 1000;
    if (part) out.push([under1000(part), name].filter(Boolean).join(" "));
  }
  return out.join(" ");
}
const UNITS: Record<string, [string, string]> = {
  INR: ["Rupees", "paise"],
  USD: ["US dollars", "cents"],
  EUR: ["Euros", "cents"],
  GBP: ["Pounds sterling", "pence"],
  AED: ["UAE dirhams", "fils"],
};
export function inWords(n: number, currency: string) {
  const c = Math.round(Math.abs(n) * 100);
  const whole = Math.floor(c / 100);
  const small = c % 100;
  const [unit, sub] = UNITS[currency] ?? [currency, "hundredths"];
  return `${unit} ${(currency === "INR" ? indian : western)(whole)}${small ? ` and ${under100(small)} ${sub}` : ""} only`;
}

/* Reading an invoice -------------------------------------------------------- */
export const senderOf = (inv: Invoice, profile: BillingProfile) => (inv.data.from ? { ...EMPTY_PROFILE, ...inv.data.from } : profile);
export const isOverdue = (inv: Pick<Invoice, "status" | "due_on">) => inv.status === "sent" && !!inv.due_on && inv.due_on < todayIso();
export const documentName = (inv: Invoice, from: BillingProfile) => (inv.data.tax !== "none" && from.gstin.trim() ? "Tax invoice" : "Invoice");
/** The line above the title: what to pay and by when, or that it's settled. */
export function headline(inv: Invoice, due: number) {
  if (inv.status === "void") return "Cancelled";
  if (inv.status === "paid") return inv.paid_on ? `Paid ${longDate(inv.paid_on)}` : "Paid";
  if (due <= 0) return "";
  return `${amount(due, inv.currency)} due ${inv.due_on ? longDate(inv.due_on) : "on receipt"}`;
}
export const fileName = (inv: Invoice) =>
  `Invoice ${inv.number} ${inv.client || inv.data.to.name}`
    .replace(/[/\\]+/g, "-")
    .replace(/[^\p{L}\p{N} ._&-]+/gu, "")
    .replace(/\s+/g, " ")
    .trim();

/** The payment terms with {number}, {due} and {email} filled in. */
export function termsText(inv: Invoice, from: BillingProfile) {
  const days = inv.due_on ? daysBetween(inv.issued_on, inv.due_on) : null;
  const due = days === null || days <= 0 ? "Due on receipt" : `Due within ${days} day${days === 1 ? "" : "s"}, by ${longDate(inv.due_on)}`;
  return inv.data.terms
    .replace(/\{number\}/g, `**${inv.number}**`)
    .replace(/\{due\}/g, due)
    .replace(/\{email\}/g, from.email || "the studio");
}

/** The lines a GST invoice has to carry besides the figures. */
export function taxNote(inv: Invoice, from: BillingProfile) {
  const d = inv.data;
  if (d.tax === "none" || !from.gstin.trim()) return "";
  if (d.tax === "export")
    return `${from.lut.trim() ? `Supply meant for export under LUT ${from.lut.trim()}, without payment of integrated tax.` : "Export of services."} Place of supply: ${d.to.country.trim() || "outside India"}. Tax payable on reverse charge: No.`;
  const code = stateOf(d.to) || stateOf(from);
  return `${code ? `Place of supply: ${stateName(code)} (${code}). ` : ""}Tax payable on reverse charge: No.`;
}

export interface PayRow {
  label: string;
  value: string;
}
/** Payment from another country: by SWIFT, and never by UPI. */
export const fromAbroad = (inv: Invoice) => inv.data.tax === "export" || inv.currency !== "INR" || !isIndia(inv.data.to.country);
export const payRows = (p: BillingProfile, abroad = false): PayRow[] =>
  [
    { label: "Account name", value: p.accountName },
    { label: "Bank", value: p.bank },
    { label: "Account no.", value: p.accountNo },
    { label: "IFSC", value: p.ifsc },
    { label: "SWIFT", value: abroad ? p.swift : "" },
    { label: "UPI", value: abroad ? "" : p.upi },
  ].filter((r) => r.value.trim());
export const payHeading = (p: BillingProfile, abroad = false) => (abroad ? "Pay by bank transfer" : p.accountNo.trim() && p.upi.trim() ? "Pay by bank transfer or UPI" : p.upi.trim() && !p.accountNo.trim() ? "Pay by UPI" : "Pay by bank transfer");

const lines = (...parts: string[]) => parts.flatMap((p) => p.split("\n")).map((s) => s.trim()).filter(Boolean);
export const fromLines = (p: BillingProfile) =>
  lines(p.address, [stateName(p.state) && !p.address.toLowerCase().includes(stateName(p.state).toLowerCase()) ? stateName(p.state) : "", p.country && !p.address.toLowerCase().includes(p.country.toLowerCase()) ? p.country : ""].filter(Boolean).join(", "), [p.gstin && `GSTIN ${p.gstin.toUpperCase()}`, p.pan && `PAN ${p.pan.toUpperCase()}`].filter(Boolean).join(" · "), p.email, p.phone);
export const toLines = (t: InvoiceData["to"]) =>
  lines(
    t.address,
    [stateName(t.state) && !t.address.toLowerCase().includes(stateName(t.state).toLowerCase()) ? stateName(t.state) : "", t.country && !t.address.toLowerCase().includes(t.country.toLowerCase()) ? t.country : ""].filter(Boolean).join(", "),
    t.gstin && `GSTIN ${t.gstin.toUpperCase()}`,
    t.attn && `Attn: ${t.attn}`,
    t.email
  );

/** What's still missing before this can go to a client. */
export function missingFrom(inv: Invoice, from: BillingProfile): { text: string; where: "invoice" | "details" }[] {
  const d = inv.data;
  const t = totalsOf(d, inv.currency, from);
  const out: { text: string; where: "invoice" | "details" }[] = [];
  const add = (when: boolean, text: string, where: "invoice" | "details" = "invoice") => when && out.push({ text, where });
  add(!d.to.name.trim(), "The client's name");
  add(!d.to.address.trim(), "The client's address");
  add(!d.items.some((i) => i.title.trim()), "At least one line saying what this is for");
  add(t.total <= 0, "An amount");
  add(!inv.due_on, "A due date");
  add(!from.address.trim(), "The studio's address", "details");
  const abroad = fromAbroad(inv);
  add(!from.accountNo.trim() && (abroad || !from.upi.trim()), abroad ? "A bank account to pay into" : "A bank account or UPI ID to pay into", "details");
  add(abroad && !!from.accountNo.trim() && !from.swift.trim(), "A SWIFT code, so a client abroad can pay", "details");
  add(d.tax !== "none" && !from.gstin.trim(), "The studio's GSTIN — GST can only be charged with one", "details");
  add((d.tax === "intra" || d.tax === "inter") && !stateOf(d.to), "The client's state, for the place of supply");
  add(d.tax !== "none" && !!from.gstin.trim() && d.items.some((i) => i.title.trim() && !i.sac.trim()), "A SAC code on each line (GST invoices need one)");
  add(!!from.gstin.trim() && inv.number.length > 16, "A shorter number — GST allows 16 characters");
  return out;
}

export const newItem = (sac = ""): InvoiceItem => ({ title: "", detail: "", sac, qty: 1, rate: 0 });

/** Fills any gaps, so an older saved invoice still opens after changes here. */
export function withDefaults(d: Partial<InvoiceData> | null | undefined, p: BillingProfile = EMPTY_PROFILE): InvoiceData {
  const x = d ?? {};
  return {
    from: x.from ?? null,
    to: { name: "", attn: "", address: "", state: "", country: "India", gstin: "", email: "", ...x.to },
    project: x.project ?? "",
    reference: x.reference ?? "",
    items: (x.items ?? [newItem(p.sac)]).map((i) => ({ ...newItem(), ...i })),
    discount: { kind: "percent", value: 0, ...x.discount },
    tax: x.tax ?? "none",
    gstRate: x.gstRate ?? p.gstRate,
    received: x.received ?? 0,
    round: x.round ?? true,
    note: x.note ?? "",
    terms: x.terms ?? p.terms,
    signature: x.signature ?? true,
  };
}
