/** Fill {tokens} in CMS text, e.g. fill("Write to {name}", { name: "Ishita" }). */
export function fill(text: string | undefined, tokens: Record<string, string | number>): string {
  return (text ?? "").replace(/\{(\w+)\}/g, (m, k: string) => (k in tokens ? String(tokens[k]) : m));
}

export const pad2 = (n: number) => String(n).padStart(2, "0");

/** "/work#index" → { page: "/work", targetId: "index" }. */
export function splitHref(href: string): { page: string; targetId?: string } {
  const [page, hash] = href.split("#");
  return { page: page || "/", targetId: hash || undefined };
}

/** Links that leave the site (or open mail) are plain <a> tags. */
export const isExternal = (href: string) => /^(https?:|mailto:|tel:)/i.test(href);

/** A link from the CMS, made safe to put in an href: site paths, in-page
 *  anchors, web, mail and phone links pass; anything else (javascript:,
 *  data:, …) becomes a harmless "#". "about" is read as "/about". */
export function safeHref(href: string | undefined): string {
  const h = (href ?? "").trim();
  if (!h) return "#";
  if (/^(https?:\/\/|mailto:|tel:)/i.test(h)) return h;
  if (h.startsWith("//")) return "#";
  if (h.startsWith("/") || h.startsWith("#")) return h;
  if (/^[a-z][a-z0-9+.-]*:/i.test(h)) return "#";
  return `/${h}`;
}

/** Social links that point at a real profile. A network's front page
 *  ("https://instagram.com") is a placeholder, not a profile, so it's left
 *  out until the CMS has the studio's own address. */
export function profileLinks<T extends { href?: string }>(links: T[] | undefined): T[] {
  return (links ?? []).filter((l) => /^https?:\/\/[^/]+\/[^/?#]+/i.test((l.href ?? "").trim()));
}

/** A label in brackets, "(Story)", without doubling brackets the text
 *  already has: "(01) Story" stays as it is. */
export function paren(label: string | number | undefined): string {
  const t = String(label ?? "").trim();
  if (!t) return "";
  return t.startsWith("(") ? t : `(${t})`;
}
