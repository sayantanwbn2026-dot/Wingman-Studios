import light from "@expo-google-fonts/geist/300Light/Geist_300Light.ttf?url";
import regular from "@expo-google-fonts/geist/400Regular/Geist_400Regular.ttf?url";
import medium from "@expo-google-fonts/geist/500Medium/Geist_500Medium.ttf?url";
import type { Measure, Style, Weight } from "./layout";

/* The documents are set in Geist, as the studio's Figma documents are: Switzer
   has no ₹ sign and no even-width figures. It's served with the CMS (never
   from another site) and only when an invoice is opened. */
const FILES: Record<Weight, string> = { 300: light, 400: regular, 500: medium };
export const FAMILY = "Geist Documents";

const bytes = new Map<Weight, Promise<ArrayBuffer>>();
/** The font file itself, for putting inside the PDF and the Word file. */
export const fontBytes = (w: Weight) => {
  let p = bytes.get(w);
  if (!p) {
    p = fetch(FILES[w]).then((r) => {
      if (!r.ok || /html/.test(r.headers.get("content-type") ?? "")) throw new Error("The invoice font couldn't be loaded. Reload the page and try again.");
      return r.arrayBuffer();
    });
    p.catch(() => bytes.delete(w));
    bytes.set(w, p);
  }
  return p;
};

let ready: Promise<void> | null = null;
/** Makes the typeface available to the preview and the measuring below. */
export const loadFonts = () => {
  ready ??= Promise.all(
    ([300, 400, 500] as Weight[]).map(async (w) => {
      const face = new FontFace(FAMILY, await fontBytes(w), { weight: String(w) });
      document.fonts.add(await face.load());
    })
  ).then(() => undefined);
  ready.catch(() => (ready = null));
  return ready;
};

let ctx: CanvasRenderingContext2D | null = null;
const widths = new Map<string, number>();
/** How wide some text is, in points. Measured large, so it isn't rounded. */
export const measure: Measure = (s: string, style: Style) => {
  const key = `${style.weight}|${s}`;
  let w = widths.get(key);
  if (w === undefined) {
    ctx ??= document.createElement("canvas").getContext("2d");
    if (!ctx) return s.length * style.size * 0.55;
    ctx.font = `${style.weight} 100px "${FAMILY}"`;
    w = ctx.measureText(s).width / 100;
    if (widths.size > 6000) widths.clear();
    widths.set(key, w);
  }
  return (w + (style.track ?? 0) * [...s].length) * style.size;
};
