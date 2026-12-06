import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Check, Copy, Download, RotateCw } from "lucide-react";
import React, { useState } from "react";
import { useContent } from "../../cms/content";
import { paren } from "../../cms/text";
import { Reveal } from "../../motion/primitives";
import { WingMark } from "../WingMark";

/* The studio's business card. It leans toward the pointer, catches the light,
   turns over on a tap, and "Save to contacts" hands over a real contact card
   (.vcf) — on a phone it opens straight in Contacts. Words come from the CMS
   (Contact → Business card); the details from Studio & SEO. */

const esc = (v: string) => v.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");

function vcard(f: { name: string; title: string; email: string; phone: string; url: string; location: string; note: string }) {
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:;;;;`,
    `FN:${esc(f.name)}`,
    `ORG:${esc(f.name)}`,
    f.title ? `TITLE:${esc(f.title)}` : "",
    f.email ? `EMAIL;TYPE=INTERNET,WORK:${esc(f.email)}` : "",
    f.phone ? `TEL;TYPE=WORK,VOICE:${esc(f.phone)}` : "",
    f.url ? `URL:${esc(f.url)}` : "",
    f.location ? `ADR;TYPE=WORK:;;;;;;${esc(f.location)}` : "",
    f.note ? `NOTE:${esc(f.note)}` : "",
    "END:VCARD",
  ]
    .filter(Boolean)
    .join("\r\n");
}

export const BusinessCard: React.FC = () => {
  const { contact, settings } = useContent();
  const K = contact.card;
  const reduced = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState(false);

  // Pointer tilt and the light that follows it.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [9, -9]), { stiffness: 180, damping: 18 });
  const ry = useSpring(useTransform(px, [0, 1], [-12, 12]), { stiffness: 180, damping: 18 });
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgba(245,243,239,0.22), rgba(245,243,239,0) 55%)`;

  if (!K.show) return null;

  const site = (settings.seo as { siteUrl?: string }).siteUrl?.trim() || (typeof window !== "undefined" ? window.location.origin : "");
  const hours = `${String(settings.hours.open).padStart(2, "0")}–${String(settings.hours.close).padStart(2, "0")} ${settings.hours.timezoneLabel}`;

  const save = () => {
    const text = vcard({
      name: settings.studioName,
      title: settings.descriptor,
      email: settings.email,
      phone: K.phone,
      url: site,
      location: settings.location,
      note: K.line,
    });
    const blob = new Blob([text], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${settings.studioName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "contact"}.vcf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const copy = () => {
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(settings.email).then(done, done);
    else done();
  };

  const face = "absolute inset-0 flex flex-col justify-between overflow-hidden p-5 [backface-visibility:hidden] min-[810px]:p-6";

  return (
    <div className="flex flex-col gap-8">
      <Reveal className="flex flex-col gap-3">
        <p className="type-micro text-[#52694F]">{paren(K.label)}</p>
        <h2 className="type-lead max-w-[22ch] text-[#2A2926]">
          {K.title} <span className="text-[#6E6B64]">{K.muted}</span>
        </h2>
      </Reveal>

      <div
        className="w-full max-w-[440px] [perspective:1100px]"
        onPointerMove={(e) => {
          if (reduced || e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width);
          py.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
      >
        <motion.button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-label={K.flipLabel}
          aria-pressed={flipped}
          style={reduced ? undefined : { rotateX: rx, rotateY: ry }}
          initial={reduced ? false : { opacity: 0, y: 30, rotateZ: -6 }}
          whileInView={{ opacity: 1, y: 0, rotateZ: -2 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
          className="relative block aspect-[85/55] w-full cursor-pointer [transform-style:preserve-3d] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#2A2926]"
        >
          <motion.div
            className="absolute inset-0 [transform-style:preserve-3d]"
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 110, damping: 15 }}
          >
            {/* Front */}
            <div className={`${face} bg-[#1C1B19] text-[#F5F3EF]`}>
              <div className="flex items-start justify-between">
                <WingMark className="w-[64px] text-[#8E9A8B] min-[810px]:w-[78px]" />
                <span className="type-micro text-[#F5F3EF]/60">{settings.location}</span>
              </div>
              <div className="flex items-end justify-between gap-4 text-left">
                <span className="type-micro text-[#F5F3EF]">{settings.wordmarkSmall}</span>
                <span className="type-micro text-right text-[#F5F3EF]/60">{K.line}</span>
              </div>
              {!reduced ? <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 mix-blend-screen" style={{ background: glare }} /> : null}
            </div>

            {/* Back */}
            <div className={`${face} bg-[#F5F3EF] text-left text-[#2A2926] outline outline-1 -outline-offset-1 outline-[#DEDAD3] [transform:rotateY(180deg)]`}>
              <div className="flex items-start justify-between gap-4">
                <span className="type-micro text-[#6E6B64]">{K.backTitle}</span>
                <WingMark className="w-[34px] text-[#2A2926]" />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="break-all text-[clamp(16px,4.6vw,22px)] leading-tight tracking-[-0.02em]">{settings.email}</span>
                {K.phone ? <span className="type-small tabular-nums">{K.phone}</span> : null}
                <span className="type-micro pt-2 text-[#6E6B64]">
                  {K.hoursLabel} · {hours}
                </span>
                {site ? <span className="type-micro text-[#6E6B64]">{site.replace(/^https?:\/\//, "")}</span> : null}
              </div>
            </div>
          </motion.div>
        </motion.button>
      </div>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="type-micro inline-flex min-h-[44px] cursor-pointer items-center gap-2 px-3 text-[#2A2926] transition-colors hover:bg-[#ECE9E3] -ml-3"
        >
          <RotateCw className="h-3.5 w-3.5" strokeWidth={1.5} />
          {K.flipLabel}
        </button>
        <button
          type="button"
          onClick={save}
          className="type-micro inline-flex min-h-[44px] cursor-pointer items-center gap-2 px-3 text-[#2A2926] transition-colors hover:bg-[#ECE9E3]"
        >
          <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
          {K.saveLabel}
        </button>
        <button
          type="button"
          onClick={copy}
          className="type-micro inline-flex min-h-[44px] cursor-pointer items-center gap-2 px-3 text-[#2A2926] transition-colors hover:bg-[#ECE9E3]"
          aria-live="polite"
        >
          {copied ? <Check className="h-3.5 w-3.5" strokeWidth={1.5} /> : <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />}
          {copied ? K.copiedLabel : K.copyLabel}
        </button>
      </div>
    </div>
  );
};
