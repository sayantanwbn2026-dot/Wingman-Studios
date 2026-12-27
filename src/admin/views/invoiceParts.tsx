import React, { useState } from "react";
import { isOverdue, type Invoice } from "../invoice/model";
import { TextInput, cx, errorText } from "../ui";

/* Pieces shared by the invoice screens. */

export const Section: React.FC<{ title: string; aside?: React.ReactNode; children: React.ReactNode }> = ({ title, aside, children }) => (
  <section className="flex flex-col gap-4">
    <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#2A2926] pb-2">
      <h2 className="text-[18px] tracking-[-0.01em] text-[#2A2926]">{title}</h2>
      {aside}
    </div>
    {children}
  </section>
);

const parse = (s: string) => Number(s.replace(/[,\s₹$€£]/g, "")) || 0;

/** A figure typed the way people write it: 1,25,000 and 1250.50 both work.
 *  With `money` (a currency) it's shown grouped once you've moved on. */
export const NumberInput: React.FC<{ id?: string; value: number; onChange: (v: number) => void; className?: string; label?: string; money?: string }> = ({ id, value, onChange, className, label, money }) => {
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <TextInput
      id={id}
      inputMode="decimal"
      autoComplete="off"
      aria-label={label}
      className={cx("tabular-nums", className)}
      placeholder="0"
      value={typed ?? (value ? (money ? value.toLocaleString(money === "INR" ? "en-IN" : "en-US", { minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 }) : String(value)) : "")}
      onChange={(e) => {
        const s = e.target.value.replace(/[^\d.,\s]/g, "");
        setTyped(s);
        onChange(parse(s));
      }}
      onBlur={() => setTyped(null)}
    />
  );
};

const LABELS: Record<Invoice["status"], string> = { draft: "Draft", sent: "Sent", paid: "Paid", void: "Cancelled" };
export const statusLabel = (inv: Pick<Invoice, "status" | "due_on">) => (isOverdue(inv) ? "Overdue" : LABELS[inv.status]);
/** Sage marks what's settled; red only what's late. */
export const StatusTag: React.FC<{ invoice: Pick<Invoice, "status" | "due_on"> }> = ({ invoice }) => (
  <span
    className={cx(
      "type-micro inline-flex w-fit items-center gap-1.5 whitespace-nowrap",
      isOverdue(invoice) ? "text-[#9A4B3C]" : invoice.status === "paid" ? "text-[#52694F]" : invoice.status === "sent" ? "text-[#2A2926]" : "text-[#6E6B64]"
    )}
  >
    <span
      className={cx(
        "h-1.5 w-1.5 rounded-full",
        isOverdue(invoice) ? "bg-[#9A4B3C]" : invoice.status === "paid" ? "bg-[#8E9A8B]" : invoice.status === "sent" ? "bg-[#2A2926]" : "border border-[#A9A59D]"
      )}
    />
    {statusLabel(invoice)}
  </span>
);

/** A part of the CMS that won't load has usually been replaced by a newer
 *  version since this page was opened. */
export const loadError = (e: unknown) => {
  const text = errorText(e);
  return /dynamically imported module|module script failed|load failed|failed to fetch/i.test(text) ? "Couldn't load that part of the CMS. Reload the page and try again — your work is saved." : text;
};
