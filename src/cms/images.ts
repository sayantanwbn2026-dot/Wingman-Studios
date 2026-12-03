/* Image helpers shared by the site and the CMS. Framer-hosted images can be
   asked for at several widths; anything else (CMS uploads) is used as is. */
const FRAMER = "https://framerusercontent.com/images/";

/** Full-size Framer image URL by id. */
export const framerImage = (id: string) => `${FRAMER}${id}.jpg?width=2752&height=1536`;
/** A 1024px Framer image URL by id. */
export const framerMid = (id: string) => `${FRAMER}${id}.jpg?scale-down-to=1024&width=2752&height=1536`;

/** Responsive candidates for a Framer-hosted image, so the browser decodes no
 *  more pixels than the slot needs. Pair with `sizes`. */
export function srcSetFor(src: string | undefined): string | undefined {
  if (!src || !src.startsWith(FRAMER)) return undefined;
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
  return src;
}
