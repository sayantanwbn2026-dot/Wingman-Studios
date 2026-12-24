declare global {
  interface Window {
    /** Resolves when the web font's stylesheet has arrived (set in index.html). */
    __wmFonts?: Promise<void>;
  }
}

/** Resolves once the site's own typeface is really in use. The stylesheet
 *  loads without holding up the page, so `document.fonts.ready` alone can say
 *  "ready" before the browser has heard of the font. */
export const fontsReady = (): Promise<void> =>
  (window.__wmFonts ?? Promise.resolve())
    .then(() => Promise.all(["300", "400", "500"].map((w) => document.fonts.load(`${w} 16px "Switzer"`))))
    .then(() => document.fonts.ready)
    .then(() => undefined)
    .catch(() => undefined);
