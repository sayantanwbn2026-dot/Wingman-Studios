import React, { useEffect, useState } from "react";
import { DEFAULT_TERMS, STATES, gstinProblem, type BillingProfile } from "../invoice/model";
import { saveProfile, useInvoices } from "../invoices";
import { Button, FieldShell, Select, TextArea, TextInput, errorText, toast } from "../ui";
import { NumberInput, Section } from "./invoiceParts";
import { go } from "./router";

/* The studio's own details, typed once: every draft uses them, and an invoice
   keeps its own copy from the moment it's sent. */
export const BillingDetails: React.FC = () => {
  const profile = useInvoices((s) => s.profile);
  const [f, setF] = useState(profile);
  const [busy, setBusy] = useState(false);
  // Only when it really changed: the regular refresh must not undo typing.
  const stored = JSON.stringify(profile);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setF(profile), [stored]);
  const dirty = JSON.stringify(f) !== stored;
  const set = <K extends keyof BillingProfile>(k: K, v: BillingProfile[K]) => setF((x) => ({ ...x, [k]: v }));
  const text = (k: keyof BillingProfile, label: string, more: { help?: string; placeholder?: string; type?: string } = {}) => (
    <FieldShell label={label} help={more.help} htmlFor={`bd-${k}`}>
      <TextInput id={`bd-${k}`} type={more.type} placeholder={more.placeholder} value={String(f[k])} onChange={(e) => set(k, e.target.value as never)} autoComplete="off" />
    </FieldShell>
  );
  const save = async () => {
    setBusy(true);
    try {
      await saveProfile({ ...f, gstin: f.gstin.trim().toUpperCase(), pan: f.pan.trim().toUpperCase(), ifsc: f.ifsc.trim().toUpperCase(), swift: f.swift.trim().toUpperCase() });
      toast("Billing details saved");
    } catch (e) {
      toast(errorText(e), "error");
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty && !busy) save();
      }
    };
    const onBefore = (e: BeforeUnloadEvent) => dirty && e.preventDefault();
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onBefore);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onBefore);
    };
  });
  const gst = gstinProblem(f.gstin);
  const badIfsc = f.ifsc.trim() && !/^[A-Z]{4}0[A-Z0-9]{6}$/i.test(f.ifsc.trim());

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#DEDAD3] bg-[#F5F3EF]/95 px-5 py-3 backdrop-blur min-[1024px]:px-8">
        <div className="flex min-w-0 flex-col">
          <button type="button" onClick={() => go("/invoices")} className="type-micro w-fit cursor-pointer text-[#6E6B64] hover:text-[#2A2926]">
            ← Invoices
          </button>
          <h1 className="truncate text-[22px] leading-tight tracking-[-0.02em] text-[#2A2926]">Billing details</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setF(profile)} disabled={!dirty || busy}>
            Discard
          </Button>
          <Button variant="primary" onClick={save} disabled={!dirty || busy} title="Save (Ctrl/⌘ + S)">
            {busy ? "Saving…" : dirty ? "Save" : "Saved"}
          </Button>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-[860px] flex-col gap-10 px-5 pb-24 pt-6 min-[1024px]:px-8">
        <p className="type-body max-w-[62ch] text-[#6E6B64]">These go on every invoice. Only editors can see them; nothing here appears on the website. Invoices you've already sent keep the details they were sent with.</p>
        <Section title="The studio">
          <div className="grid grid-cols-1 gap-4 min-[640px]:grid-cols-2">
            {text("brand", "Name at the top")}
            {text("legalName", "Legal or trade name", { help: "As registered. Shown under “From”." })}
            <div className="min-[640px]:col-span-2">
              <FieldShell label="Address" htmlFor="bd-address">
                <TextArea id="bd-address" minRows={2} value={f.address} onChange={(e) => set("address", e.target.value)} placeholder={"Street and area\nCity, PIN code"} />
              </FieldShell>
            </div>
            <FieldShell label="State" htmlFor="bd-state">
              <Select id="bd-state" value={f.state} onChange={(e) => set("state", e.target.value)}>
                <option value="">Choose…</option>
                {STATES.map(([c, n]) => (
                  <option key={c} value={c}>
                    {n}
                  </option>
                ))}
              </Select>
            </FieldShell>
            {text("country", "Country")}
            {text("email", "Email", { type: "email" })}
            {text("phone", "Phone (optional)", { type: "tel" })}
          </div>
        </Section>

        <Section title="Tax">
          <div className="grid grid-cols-1 gap-4 min-[640px]:grid-cols-2">
            <FieldShell label="GSTIN" help={gst ? undefined : "Leave empty if the studio isn't registered: invoices then carry no GST."} htmlFor="bd-gstin">
              <TextInput
                id="bd-gstin"
                value={f.gstin}
                autoComplete="off"
                aria-invalid={!!gst}
                onChange={(e) => {
                  const v = e.target.value.toUpperCase();
                  // The number already says the state and the PAN.
                  const full = v.trim().length === 15 && !gstinProblem(v);
                  setF((x) => ({ ...x, gstin: v, state: full ? v.trim().slice(0, 2) : x.state, pan: full ? v.trim().slice(2, 12) : x.pan }));
                }}
              />
              {gst ? <p className="type-small text-[#9A4B3C]">{gst}</p> : null}
            </FieldShell>
            {text("pan", "PAN", { help: "Filled in from the GSTIN." })}
            <FieldShell label="Usual GST rate (%)" htmlFor="bd-rate">
              <NumberInput id="bd-rate" value={f.gstRate} onChange={(v) => set("gstRate", v)} />
            </FieldShell>
            {text("sac", "Usual SAC code", { help: "The service code GST invoices carry. Design and web work is often 998391 or 998314 — check with your accountant.", placeholder: "6 digits" })}
            {text("lut", "LUT number (optional)", { help: "For clients abroad: lets a GST-registered studio invoice them without charging tax." })}
          </div>
        </Section>

        <Section title="Where clients pay">
          <div className="grid grid-cols-1 gap-4 min-[640px]:grid-cols-2">
            {text("accountName", "Account name")}
            {text("bank", "Bank and branch")}
            {text("accountNo", "Account number")}
            {text("ifsc", "IFSC", { help: badIfsc ? "An IFSC has 11 characters, with a zero in fifth place." : undefined })}
            {text("swift", "SWIFT (optional)", { help: "For payments from abroad." })}
            {text("upi", "UPI ID", { placeholder: "name@bank" })}
          </div>
        </Section>

        <Section title="How invoices look and read">
          <div className="grid grid-cols-1 gap-4 min-[640px]:grid-cols-2">
            {text("prefix", "Number starts with", { help: `The next one looks like ${f.prefix.trim() || "WS"}/26-27/001 and starts again each April.` })}
            <FieldShell label="Days to pay" htmlFor="bd-days">
              <NumberInput id="bd-days" value={f.dueDays} onChange={(v) => set("dueDays", Math.max(0, Math.round(v)))} />
            </FieldShell>
            <div className="min-[640px]:col-span-2">
              <FieldShell
                label="Payment terms"
                help="{number}, {due} and {email} fill themselves in."
                htmlFor="bd-terms"
                aside={
                  f.terms !== DEFAULT_TERMS ? (
                    <button type="button" className="type-micro cursor-pointer text-[#52694F] underline underline-offset-4" onClick={() => set("terms", DEFAULT_TERMS)}>
                      Use the agreement's wording
                    </button>
                  ) : undefined
                }
              >
                <TextArea id="bd-terms" minRows={3} value={f.terms} onChange={(e) => set("terms", e.target.value)} />
              </FieldShell>
            </div>
            {text("signatory", "Who signs (optional)", { help: "Printed under the signature line." })}
            <FieldShell label="Paper" help="White saves ink if clients print." htmlFor="bd-paper">
              <Select id="bd-paper" value={f.paper} onChange={(e) => set("paper", e.target.value as BillingProfile["paper"])}>
                <option value="warm">Studio — warm, like the agreement</option>
                <option value="white">White</option>
              </Select>
            </FieldShell>
          </div>
        </Section>
      </div>
    </div>
  );
};
