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
