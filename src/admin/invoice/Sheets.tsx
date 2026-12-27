import React, { useEffect, useMemo, useState } from "react";
import { WING_PLANES } from "../../components/WingMark";
import { errorText } from "../ui";
import { FAMILY, loadFonts, measure } from "./fonts";
import { A4, PAPER, layoutInvoice, type Mark } from "./layout";
import { senderOf, type BillingProfile, type Invoice } from "./model";

const Draw: React.FC<{ m: Mark }> = ({ m }) => {
  if (m.t === "rule") return <rect x={m.x} y={m.y} width={m.w} height={m.h} fill={m.color} />;
  if (m.t === "wing")
    return (
      <g transform={`translate(${m.x} ${m.y}) scale(${m.w / 1144})`} fill={m.color}>
        {WING_PLANES.map((p) => (
          <polygon key={p} points={p} />
        ))}
      </g>
    );
  // Letter-spacing also follows the last letter; take it back at a right edge.
  const track = (m.style.track ?? 0) * m.style.size;
  return (
    <text
      x={m.x + (m.align === "end" ? track : 0)}
      y={m.y}
      fill={m.color}
      fontSize={m.style.size}
      fontWeight={m.style.weight}
      letterSpacing={track || undefined}
      textAnchor={m.align}
      style={{ whiteSpace: "pre", fontVariantNumeric: m.tnum ? "tabular-nums" : undefined }}
    >
      {m.s}
    </text>
  );
};

/** The invoice as it will print: the same drawing the PDF is made from. */
export const Sheets: React.FC<{ invoice: Invoice; profile: BillingProfile }> = ({ invoice, profile }) => {
  const [state, setState] = useState<"loading" | "ready" | string>("loading");
  useEffect(() => {
    let off = false;
    loadFonts()
      .then(() => !off && setState("ready"))
      .catch((e) => !off && setState(errorText(e)));
    return () => {
      off = true;
    };
  }, []);
  const sheets = useMemo(() => (state === "ready" ? layoutInvoice(invoice, profile, measure) : []), [state, invoice, profile]);
  if (state !== "ready") return <p className="type-small p-6 text-[#6E6B64]">{state === "loading" ? "Opening the preview…" : state}</p>;
  const paper = senderOf(invoice, profile).paper === "white" ? "#FFFFFF" : PAPER;
  return (
    <div className="flex flex-col gap-5">
      {sheets.map((s, i) => (
        <svg
          key={i}
          viewBox={`0 0 ${A4.w} ${A4.h}`}
          role="img"
          aria-label={`Invoice ${invoice.number}, page ${i + 1} of ${sheets.length}`}
          className="block h-auto w-full border border-[#DEDAD3]"
          style={{ background: paper, fontFamily: `"${FAMILY}", sans-serif` }}
        >
          {s.map((m, j) => (
            <Draw key={j} m={m} />
          ))}
        </svg>
      ))}
    </div>
  );
};
