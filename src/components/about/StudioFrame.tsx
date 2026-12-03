import React from "react";
import { useContent } from "../../cms/content";
import { ExpandingPlate } from "../page/kit";

/* Fig. 01 — the room itself, opening to full bleed as it scrolls in. */
export const StudioFrame: React.FC = () => {
  const f = useContent().about.frame;
  if (!f.image) return null;
  return (
    <ExpandingPlate
      src={f.image}
      alt={f.alt}
      fig={f.fig}
      corner={f.corner}
      caption={{ label: f.captionLabel, text: f.caption, aside: f.aside }}
    />
  );
};
