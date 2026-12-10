import { resolve } from "../routes";
import { allLeaves, type Loc } from "./locate";
import { getState } from "./store";

/* The content health check: things that hurt visitors or search results,
   found by reading every field. Each issue points at the field that fixes
   it. Errors are broken things; warnings are worth a look. */

export interface Issue {
  level: "error" | "warning";
  title: string;
  detail: string;
  /** Where to fix it. */
  at?: { route: string; key: string; owner: string; crumb: string };
}

const at = (l: Loc) => ({ route: l.route, key: l.key, owner: l.owner, crumb: l.crumb });
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FRONT_PAGE = /^https?:\/\/(www\.)?[^/]+\/?$/i;
/** Pictures the site shows as decoration only (hidden from screen readers). */
const DECORATIVE = ["home.strip."];
const PLACEHOLDER = /\b(lorem ipsum|todo|tbd|fixme|xxx+|placeholder|your (name|company) here)\b/i;

export function runHealthCheck(): Issue[] {
  const s = getState();
  const issues: Issue[] = [];
  const leaves = allLeaves();
  const published = s.projects.filter((p) => p.published);
  const pubSlugs = published.map((p) => p.slug);
  const allSlugs = s.projects.map((p) => p.slug);
  const find = (key: string) => leaves.find((l) => l.key === key);

  /* Search results ------------------------------------------------------ */
  const site = find("settings.seo.siteUrl");
  if (site && !String(site.value ?? "").trim())
    issues.push({ level: "warning", title: "The site address isn't set", detail: "Search engines, the sitemap and link previews need the live address (e.g. https://wingman.studio). Until it's set, the Vercel address is used.", at: at(site) });
  else if (site && !/^https:\/\//i.test(String(site.value)))
    issues.push({ level: "error", title: "The site address should start with https://", detail: `It's “${site.value}”.`, at: at(site) });

  const seoPairs = leaves.filter((l) => l.path[0] === "settings" && l.path[1] === "seo" && l.path.length === 4 && (l.path[3] === "title" || l.path[3] === "description"));
  for (const l of seoPairs) {
    const v = String(l.value ?? "").trim();
    const page = String(l.path[2]);
    if (l.path[3] === "title") {
      if (!v) issues.push({ level: "error", title: `No search title for “${page}”`, detail: "Google shows the page with no proper title.", at: at(l) });
      else if (v.length > 60) issues.push({ level: "warning", title: `Search title for “${page}” is long`, detail: `${v.length} characters — Google cuts titles at about 60.`, at: at(l) });
    } else {
      if (!v) issues.push({ level: "error", title: `No search description for “${page}”`, detail: "Google will pick a random line from the page instead.", at: at(l) });
      else if (v.length > 160) issues.push({ level: "warning", title: `Search description for “${page}” is long`, detail: `${v.length} characters — Google shows about 155.`, at: at(l) });
      else if (v.length < 50) issues.push({ level: "warning", title: `Search description for “${page}” is short`, detail: `${v.length} characters — 70–155 reads best.`, at: at(l) });
    }
  }

  for (const p of published) {
    const lv = leaves.filter((l) => l.kind === "project" && l.ref === p.id);
    const get = (k: string) => lv.find((l) => l.key === `project.${k}`);
    const name = p.data.title || "Untitled project";
    const title = get("title");
    if (title && !String(title.value).trim()) issues.push({ level: "error", title: "A published project has no title", detail: `/work/${p.slug} is live without a name.`, at: at(title) });
    const cover = get("cover");
    if (cover && !String(cover.value).trim()) issues.push({ level: "error", title: `“${name}” has no cover image`, detail: "Its card on the work page and home page will be empty.", at: at(cover) });
    const alt = get("coverAlt");
    if (alt && cover && String(cover.value).trim() && !String(alt.value).trim())
      issues.push({ level: "warning", title: `“${name}”: the cover has no description`, detail: "Screen readers and Google read this text. Say what the picture shows.", at: at(alt) });
    const st = get("seo.title");
    if (st && String(st.value).length > 60) issues.push({ level: "warning", title: `“${name}”: search title is long`, detail: `${String(st.value).length} characters — Google cuts titles at about 60.`, at: at(st) });
    const sd = get("seo.description");
    const desc = String(sd?.value || p.data.headline || "");
    if (sd && desc.length > 160) issues.push({ level: "warning", title: `“${name}”: search description is long`, detail: `${desc.length} characters — Google shows about 155. (When it's empty, the headline is used.)`, at: at(sd) });
  }

  /* Links, emails, pictures, references --------------------------------- */
  for (const l of leaves) {
    const v = typeof l.value === "string" ? l.value.trim() : "";
    const key = String(l.path[l.path.length - 1]);

    if (l.fieldKind === "link" || key === "href") {
      if (!v) continue;
      if (v.startsWith("/")) {
        const path = v.split(/[?#]/)[0] || "/";
        const r = resolve(path, pubSlugs);
        if (r.kind === "notfound") {
          const m = path.match(/^\/work\/([a-z0-9-]+)\/?$/i);
          const draft = m && allSlugs.includes(m[1].toLowerCase());
          issues.push({
            level: "error",
            title: draft ? `Link to a draft project: ${v}` : `Broken link: ${v}`,
            detail: draft ? "That project isn't published, so visitors land on “not found”. Publish it or change the link." : "There's no page at that address on the site.",
            at: at(l),
          });
        }
      } else if (/^http:\/\//i.test(v)) {
        issues.push({ level: "warning", title: `Insecure link: ${v}`, detail: "Use the https:// address if the site has one.", at: at(l) });
      } else if (/^mailto:/i.test(v) && !EMAIL.test(v.slice(7).split("?")[0])) {
        issues.push({ level: "error", title: `Email link looks wrong: ${v}`, detail: "Check the address after mailto:.", at: at(l) });
      } else if (l.path[0] === "settings" && l.path[1] === "social" && FRONT_PAGE.test(v)) {
        issues.push({ level: "warning", title: `Social link is a placeholder: ${v}`, detail: "It points at the network's front page, not the studio's profile, so the site hides it. Paste the profile address.", at: at(l) });
      } else if (!/^(https:\/\/|mailto:|tel:|#)/i.test(v)) {
        issues.push({ level: "warning", title: `Link may not work: ${v}`, detail: "Links should start with /, https://, mailto: or tel:.", at: at(l) });
      }
      continue;
    }

    // An address, not a field label that happens to be called "email".
    if (key === "email" && (v.includes("@") || l.path[0] === "settings") && v && !EMAIL.test(v)) {
      issues.push({ level: "error", title: `Email address looks wrong: ${v}`, detail: "Visitors use this to reach the studio.", at: at(l) });
      continue;
    }

    if (l.fieldKind === "image" || l.fieldKind === "video" || l.fieldKind === "media") {
      if (/^http:\/\//i.test(v)) issues.push({ level: "warning", title: "Picture or video loads over http://", detail: "Browsers may block it on the live (https) site. Upload it to Media instead.", at: at(l) });
      // A picture with an empty description next to it.
      if (v && l.fieldKind === "image" && isObj(l.parent) && !DECORATIVE.some((d) => l.key.startsWith(d))) {
        const altKey = "alt" in l.parent ? "alt" : `${key}Alt` in l.parent ? `${key}Alt` : null;
        if (altKey && !String(l.parent[altKey] ?? "").trim() && !(l.kind === "project" && key === "cover")) {
          const altLoc = leaves.find((x) => x.key === [...l.path.slice(0, -1), altKey].join("."));
          issues.push({ level: "warning", title: "A picture has no description", detail: `${l.owner} › ${l.crumb}. Screen readers and Google read this text.`, at: at(altLoc ?? l) });
        }
      }
      continue;
    }

    if (l.fieldKind === "project" && v && !pubSlugs.includes(v)) {
      issues.push({ level: "error", title: `Points at a project that isn't live: ${v}`, detail: allSlugs.includes(v) ? "That project is a draft." : "No project has that address any more.", at: at(l) });
      continue;
    }
    if (l.fieldKind === "projects" && Array.isArray(l.value)) {
      for (const slug of l.value as string[])
        if (!pubSlugs.includes(slug))
          issues.push({ level: "error", title: `Lists a project that isn't live: ${slug}`, detail: allSlugs.includes(slug) ? "That project is a draft, so it's skipped on the site." : "No project has that address any more.", at: at(l) });
      continue;
    }

    if (typeof l.value === "string" && PLACEHOLDER.test(v)) {
      issues.push({ level: "warning", title: "Placeholder text", detail: `“${v.slice(0, 80)}${v.length > 80 ? "…" : ""}”`, at: at(l) });
    }
  }

  const order = { error: 0, warning: 1 };
  return issues.sort((a, b) => order[a.level] - order[b.level]);
}
