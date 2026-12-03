import React from "react";
import { STUDIO_PORTRAIT } from "../../data/studioData";
import { ExpandingPlate } from "../page/kit";

/* Fig. 01 — the room itself, opening to full bleed as it scrolls in. */
export const StudioFrame: React.FC = () => (
  <ExpandingPlate
    src={STUDIO_PORTRAIT.src}
    alt={STUDIO_PORTRAIT.alt}
    fig="Fig. 01"
    corner="India"
    caption={{
      label: "The studio",
      text: "One room, one long table. Strategy, design and code sit within earshot of each other — which is most of the method.",
      aside: "Est. 2026",
    }}
  />
);
