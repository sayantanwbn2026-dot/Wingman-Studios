import { CASE_STUDIES } from "./data/caseStudies";

/* Every page on the site, in one place. Plain data (no React) so the build
   can use it too: it writes a static copy of index.html for each route with
   the right title and description, so any URL loads directly on any host. */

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

const SITE = "Wingman Studio";
const HOME_DESCRIPTION =
  "Wingman Studio designs and builds websites, shapes brand identities and runs the marketing that puts them in front of the right people. A web development, branding and marketing studio in India.";

/** Lower-case, no trailing slash, legacy aliases folded in. */
export function normalisePath(pathname: string): string {
  let p = pathname.toLowerCase().replace(/\/+$/, "") || "/";
  if (p === "/works") p = "/work";
  if (p === "/index.html") p = "/";
  return p;
}

export function resolve(path: string): Route {
  const p = normalisePath(path);
  if (p === "/") return { kind: "home" };
  if (p === "/work") return { kind: "work" };
  if (p === "/services") return { kind: "services" };
  if (p === "/about") return { kind: "about" };
  if (p === "/contact") return { kind: "contact" };
  if (p === "/privacy-policy") return { kind: "legal", doc: "privacy" };
  if (p === "/terms") return { kind: "legal", doc: "terms" };
  const m = p.match(/^\/work\/([a-z0-9-]+)$/);
  if (m && CASE_STUDIES.some((c) => c.slug === m[1])) return { kind: "case", slug: m[1] };
  return { kind: "notfound" };
}

export function routeMeta(path: string): RouteMeta {
  const r = resolve(path);
  switch (r.kind) {
    case "home":
      return { title: `${SITE} — Web, brand & growth studio, India`, description: HOME_DESCRIPTION, number: "01", label: "Home" };
    case "work":
      return {
        title: `Work — ${SITE}`,
        description: "Case studies in web development, branding, marketing and design systems from Wingman Studio, a small studio in India.",
        number: "02",
        label: "Work",
      };
    case "case": {
      const c = CASE_STUDIES.find((x) => x.slug === r.slug)!;
      const i = CASE_STUDIES.indexOf(c);
      return {
        title: `${c.title} — ${c.discipline} case study — ${SITE}`,
        description: c.headline,
        number: String(i + 1).padStart(2, "0"),
        label: c.title,
      };
    }
    case "services":
      return {
        title: `Services — ${SITE}`,
        description: "Web development, branding & identity, marketing & growth, and product & design systems — from one small team in India.",
        number: "03",
        label: "Services",
      };
    case "about":
      return {
        title: `About — ${SITE}`,
        description:
          "Wingman Studio is a small web, brand and growth studio in India: founded in 2026 by two founders who work on every project. Our story and the people behind the work.",
        number: "04",
        label: "About",
      };
    case "contact":
      return {
        title: `Contact — ${SITE}`,
        description: "Tell us what you're making. Wingman Studio replies within one working day, usually with questions.",
        number: "05",
        label: "Contact",
      };
    case "legal":
      return r.doc === "privacy"
        ? { title: `Privacy — ${SITE}`, description: "How Wingman Studio handles what you send us.", number: "—", label: "Privacy" }
        : { title: `Terms — ${SITE}`, description: "Terms for using the Wingman Studio website.", number: "—", label: "Terms" };
    default:
      return { title: `Not found — ${SITE}`, description: HOME_DESCRIPTION, number: "404", label: "Not found" };
  }
}

/** Routes the build writes a static copy for. */
export const STATIC_ROUTES: string[] = [
  "/work",
  ...CASE_STUDIES.map((c) => `/work/${c.slug}`),
  "/services",
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms",
];
