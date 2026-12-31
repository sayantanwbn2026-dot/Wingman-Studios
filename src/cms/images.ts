/* Image helpers shared by the site and the CMS. Framer-hosted images can be
   asked for at several widths. CMS uploads live full size in Supabase storage
   (its own resizing isn't on this plan), so on the deployed site they're
   resized by Vercel's image optimizer instead — the browser fetches only the
   width its slot needs. Locally there's no optimizer, so the original is used. */
const FRAMER = "https://framerusercontent.com/images/";

/** Storage hosts the optimizer may fetch from. Keep in step with
 *  `images.remotePatterns` in vercel.json: a host missing there would make the
 *  optimizer refuse, and the picture wouldn't show. */
const OPTIMIZED_HOSTS = ["yebllvfefexyorvgqcqj.supabase.co", "hoirqrkdgbmvpwutwuwj.supabase.co"];
/** Widths and quality the optimizer is allowed to make (vercel.json `images`). */
const WIDTHS = [480, 960, 1440, 2048] as const;
const QUALITY = 70;

/* If the optimizer ever refuses (a misconfiguration, a host it doesn't know,
   its monthly allowance used up), every image falls back to its original and
   the rest of the visit skips the optimizer — nothing is ever left blank. */
let optimizerDown = false;

const canOptimize = () =>
  !optimizerDown && typeof location !== "undefined" && !/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);

const OPTIMIZER = "/_vercel/image?";

/** The original address behind an optimizer address (or the address itself). */
export function originalOf(src: string): string {
  const at = src.indexOf(OPTIMIZER);
  if (at < 0) return src;
  return new URLSearchParams(src.slice(at + OPTIMIZER.length)).get("url") || src;
}

/** Retries an image that came through the optimizer with its original. */
export function fallBack(img: HTMLImageElement): boolean {
  const through = `${img.currentSrc || ""} ${img.src || ""} ${img.getAttribute("srcset") || ""}`.includes(OPTIMIZER);
  if (!through) return false;
  optimizerDown = true;
  const original = originalOf(img.getAttribute("src") || img.src);
  img.removeAttribute("srcset");
  if (img.src !== original) img.src = original;
  return true;
}

/** One listener for every image on the page (errors don't bubble, so it
 *  listens on the way down). */
export function installImageFallback() {
  if (typeof window === "undefined") return;
  window.addEventListener(
    "error",
    (e) => {
      if (e.target instanceof HTMLImageElement) fallBack(e.target);
    },
    true
  );
}

const optimizable = (src: string) => {
  if (!canOptimize()) return false;
  try {
    const u = new URL(src);
    return u.protocol === "https:" && OPTIMIZED_HOSTS.includes(u.hostname) && u.pathname.startsWith("/storage/v1/object/public/");
  } catch {
    return false;
  }
};

const resized = (src: string, w: (typeof WIDTHS)[number]) => `/_vercel/image?url=${encodeURIComponent(src)}&w=${w}&q=${QUALITY}`;

/** An image at about the given display width (CSS px × 2), or as it is. */
export function sized(src: string | undefined, cssWidth: number): string {
  if (!src) return "";
  if (src.startsWith(FRAMER)) return `${src.split("?")[0]}?scale-down-to=${cssWidth * 2 > 1024 ? 2048 : 1024}&width=2752&height=1536`;
  if (!optimizable(src)) return src;
  const want = cssWidth * 2;
  return resized(src, WIDTHS.find((w) => w >= want) ?? 2048);
}

/** Full-size Framer image URL by id. */
export const framerImage = (id: string) => `${FRAMER}${id}.jpg?width=2752&height=1536`;
/** A 1024px Framer image URL by id. */
export const framerMid = (id: string) => `${FRAMER}${id}.jpg?scale-down-to=1024&width=2752&height=1536`;

/** Responsive candidates for a Framer-hosted image, so the browser decodes no
 *  more pixels than the slot needs. Pair with `sizes`. */
export function srcSetFor(src: string | undefined): string | undefined {
  if (!src) return undefined;
  if (optimizable(src)) return WIDTHS.map((w) => `${resized(src, w)} ${w}w`).join(", ");
  if (!src.startsWith(FRAMER)) return undefined;
  const base = src.split("?")[0];
  return [
    `${base}?scale-down-to=512&width=2752&height=1536 512w`,
    `${base}?scale-down-to=1024&width=2752&height=1536 1024w`,
    `${base}?scale-down-to=2048&width=2752&height=1536 2048w`,
    `${base}?width=2752&height=1536 2752w`,
  ].join(", ");
}

/** A small version of an image for thumbnails and blurred backdrops. */
export function smallImage(src: string | undefined): string {
  if (!src) return "";
  if (src.startsWith(FRAMER)) return `${src.split("?")[0]}?scale-down-to=512&width=2752&height=1536`;
  if (optimizable(src)) return resized(src, 480);
  return src;
}
