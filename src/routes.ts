import type { SiteContent } from "./cms/content";

/* Every page on the site, in one place. Plain data (no React) so the build
   can use it too: it writes a static copy of index.html for each route with
   the right title and description, so any URL loads directly on any host.
   Titles and descriptions come from the CMS (Settings → SEO, and each
   project's SEO fields). */

export type Route =
  | { kind: "home" }
  | { kind: "work" }
  | { kind: "case"; slug: string }
  | { kind: "services" }
  | { kind: "about" }
  | { kind: "contact" }
  | { kind: "legal"; doc: "privacy" | "terms" }
  | { kind: "notfound" };

export interface RouteMeta {
  title: string;
  description: string;
  /** Shown on the page-change curtain: matches the menu numbering. */
  number: string;
  label: string;
}

type MetaContent = Pick<SiteContent, "settings" | "navigation" | "projects">;

/** Lower-case, no trailing slash, legacy aliases folded in. */
export function normalisePath(pathname: string): string {
  let p = pathname.toLowerCase().replace(/\/+$/, "") || "/";
  if (p === "/works") p = "/work";
  if (p === "/index.html") p = "/";
  return p;
}

export function resolve(path: string, slugs: string[]): Route {
  const p = normalisePath(path);
  if (p === "/") return { kind: "home" };
  if (p === "/work") return { kind: "work" };
  if (p === "/services") return { kind: "services" };
  if (p === "/about") return { kind: "about" };
  if (p === "/contact") return { kind: "contact" };
  if (p === "/privacy-policy") return { kind: "legal", doc: "privacy" };
  if (p === "/terms") return { kind: "legal", doc: "terms" };
  const m = p.match(/^\/work\/([a-z0-9-]+)$/);
  if (m && slugs.includes(m[1])) return { kind: "case", slug: m[1] };
  return { kind: "notfound" };
}

export function routeMeta(path: string, c: MetaContent): RouteMeta {
  const r = resolve(path, c.projects.map((x) => x.slug));
  const seo = c.settings.seo;
  const nav = (href: string, fallback: string) => {
    const item = c.navigation.items.find((n) => n.href === href);
    return { number: item?.number ?? "—", label: item?.label ?? fallback };
  };
  switch (r.kind) {
    case "home":
      return { ...seo.home, ...nav("/", "Home") };
    case "work":
      return { ...seo.work, ...nav("/work", "Work") };
    case "case": {
      const i = c.projects.findIndex((x) => x.slug === r.slug);
      const p = c.projects[i];
      return {
        title: p.seo?.title || `${p.title} — ${seo.siteName}`,
        description: p.seo?.description || p.headline,
        number: String(i + 1).padStart(2, "0"),
        label: p.title,
      };
    }
    case "services":
      return { ...seo.services, ...nav("/services", "Services") };
    case "about":
      return { ...seo.about, ...nav("/about", "About") };
    case "contact":
      return { ...seo.contact, ...nav("/contact", "Contact") };
    case "legal":
      return r.doc === "privacy" ? { ...seo.privacy, number: "—", label: "Privacy" } : { ...seo.terms, number: "—", label: "Terms" };
    default:
      return { ...seo.notFound, number: "404", label: "Not found" };
  }
}

/** Routes the build writes a static copy for. */
export const staticRoutes = (c: MetaContent): string[] => [
  "/work",
  ...c.projects.map((p) => `/work/${p.slug}`),
  "/services",
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms",
];
