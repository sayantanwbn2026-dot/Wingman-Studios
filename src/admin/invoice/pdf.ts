import fontkit from "@pdf-lib/fontkit";
import {
  PDFArray,
  PDFDocument,
  PDFHexString,
  PDFNumber,
  PDFOperator,
  PDFOperatorNames,
  beginText,
  endText,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  setCharacterSpacing,
  setFillingColor,
  setFontAndSize,
  setTextMatrix,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import { WING_PLANES } from "../../components/WingMark";
import { fontBytes, loadFonts, measure } from "./fonts";
import { A4, PAPER, layoutInvoice, type Mark, type Weight } from "./layout";
import { documentName, senderOf, type BillingProfile, type Invoice } from "./model";

/* The PDF: the same drawing as the preview, as real text in the embedded
   typeface (so it's sharp at any size, selectable and searchable). */

const hex = (c: string) => rgb(parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255);

interface Laid {
  glyphs: { advanceWidth: number }[];
  positions: { xAdvance: number }[];
}
interface Face {
  font: PDFFont;
  layout: (s: string) => Laid;
  upm: number;
}

/** pdf-lib places letters by their plain widths; this keeps the typeface's own
 *  kerning, so the PDF is spaced like the preview. */
function drawText(page: PDFPage, m: Extract<Mark, { t: "text" }>, f: Face, key: Parameters<typeof setFontAndSize>[0]) {
  const { glyphs, positions } = f.layout(m.s);
  const codes = f.font.encodeText(m.s).asString().match(/.{4}/g) ?? [];
  const track = (m.style.track ?? 0) * m.style.size;
  const parts = PDFArray.withContext(page.doc.context);
  let run = "";
  let width = 0;
  codes.forEach((c, i) => {
    run += c;
    width += positions[i].xAdvance;
    const kern = Math.round(((glyphs[i].advanceWidth - positions[i].xAdvance) * 1000) / f.upm);
    if (kern && i < codes.length - 1) {
      parts.push(PDFHexString.of(run));
      parts.push(PDFNumber.of(kern));
      run = "";
    }
  });
  if (run) parts.push(PDFHexString.of(run));
  const w = (width / f.upm) * m.style.size + track * Math.max(0, codes.length - 1);
  page.pushOperators(
    pushGraphicsState(),
    beginText(),
    setFillingColor(hex(m.color)),
    setFontAndSize(key, m.style.size),
    setCharacterSpacing(track),
    setTextMatrix(1, 0, 0, 1, m.align === "end" ? m.x - w : m.x, A4.h - m.y),
    PDFOperator.of(PDFOperatorNames.ShowTextAdjusted, [parts]),
    endText(),
    popGraphicsState()
  );
}

export async function invoicePdf(inv: Invoice, profile: BillingProfile): Promise<Blob> {
  await loadFonts();
  const from = senderOf(inv, profile);
  const sheets = layoutInvoice(inv, profile, measure);
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(`${documentName(inv, from)} ${inv.number}`, { showInWindowTitleBar: true });
  pdf.setAuthor(from.legalName || from.brand);
  pdf.setSubject([inv.data.to.name, inv.data.project].filter(Boolean).join(" — "));
  pdf.setCreator(from.brand);
  pdf.setProducer(from.brand);
  pdf.setLanguage("en-IN");

  // One face per weight, and another with even-width figures for the columns.
  const faces = new Map<string, Face>();
  const face = async (w: Weight, tnum: boolean) => {
    const k = `${w}${tnum}`;
    const had = faces.get(k);
    if (had) return had;
    const data = await fontBytes(w);
    const features = tnum ? { tnum: true } : undefined;
    const font = await pdf.embedFont(data, { subset: true, features });
    const raw = fontkit.create(new Uint8Array(data)) as unknown as { unitsPerEm: number; layout: (s: string, f?: Record<string, boolean>) => Laid };
    const made: Face = { font, upm: raw.unitsPerEm, layout: (s) => raw.layout(s, features) };
    faces.set(k, made);
    return made;
  };

  for (const sheet of sheets) {
    const page = pdf.addPage([A4.w, A4.h]);
    if (from.paper !== "white") page.drawRectangle({ x: 0, y: 0, width: A4.w, height: A4.h, color: hex(PAPER) });
    const keys = new Map<Face, Parameters<typeof setFontAndSize>[0]>();
    for (const m of sheet) {
      if (m.t === "rule") page.drawRectangle({ x: m.x, y: A4.h - m.y - m.h, width: m.w, height: m.h, color: hex(m.color) });
      else if (m.t === "wing") {
        for (const p of WING_PLANES) page.drawSvgPath(`M ${p.replace(/ /g, " L ")} Z`, { x: m.x, y: A4.h - m.y, scale: m.w / 1144, color: hex(m.color) });
      } else {
        const f = await face(m.style.weight, !!m.tnum);
        let key = keys.get(f);
        if (!key) keys.set(f, (key = page.node.newFontDictionary(f.font.name, f.font.ref)));
        drawText(page, m, f, key);
      }
    }
  }
  return new Blob([(await pdf.save()) as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
}
