import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { SEED_DOCS } from "./src/cms/seed";
import { SEED_PROJECTS } from "./src/cms/seed/projects";
import { routeMeta, staticRoutes as routeList } from "./src/routes";

import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./src/cms/config";
import { mergeDeep } from "./src/cms/merge";
import type { Project } from "./src/cms/types";

const SEED_META = { settings: SEED_DOCS.settings, navigation: SEED_DOCS.navigation, ui: SEED_DOCS.ui, projects: SEED_PROJECTS };
type Meta = typeof SEED_META;

/* At build time, use the live CMS content for page titles, descriptions and
   the list of project pages, so search engines see the latest. Falls back to
   the seed if the CMS isn't set up or can't be reached. */
let metaOnce: Promise<Meta> | null = null;
const liveMetaOnce = () => (metaOnce ??= liveMeta());

async function liveMeta(): Promise<Meta> {
  const url = process.env.VITE_SUPABASE_URL || SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY || SUPABASE_ANON_KEY;
  if (!url || !key) return SEED_META;
  try {
    const headers = { apikey: key, Authorization: `Bearer ${key}` };
    const ctl = AbortSignal.timeout(8000);
    const [d, p] = await Promise.all([
      fetch(`${url}/rest/v1/site_documents?select=key,data&key=in.(settings,navigation,ui)`, { headers, signal: ctl }),
      fetch(`${url}/rest/v1/projects?select=slug,data&published=eq.true&order=sort.asc`, { headers, signal: ctl }),
    ]);
    if (!d.ok || !p.ok) return SEED_META;
    const docs = (await d.json()) as { key: string; data: unknown }[];
    const projects = (await p.json()) as { slug: string; data: Project }[];
    const doc = (k: string) => docs.find((x) => x.key === k)?.data;
    return {
      settings: mergeDeep(SEED_DOCS.settings, doc("settings")),
      navigation: mergeDeep(SEED_DOCS.navigation, doc("navigation")),
      ui: mergeDeep(SEED_DOCS.ui, doc("ui")),
      projects: projects.length ? projects.map((x) => ({ ...x.data, slug: x.slug })) : SEED_PROJECTS,
    };
  } catch {
    return SEED_META;
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* The build is a single self-contained index.html. Writing a copy of it for
   every route (each with its own title and description) lets any URL load
   directly on any static host, with or without SPA fallbacks. */
const escapeAttr = (t: string) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function staticRoutes(): Plugin {
  return {
    name: "wingman-static-routes",
    apply: "build",
    async closeBundle() {
      const META = await liveMetaOnce();
      const dist = path.resolve(__dirname, "dist");
      const src = path.join(dist, "index.html");
      if (!fs.existsSync(src)) return;
      const base = fs.readFileSync(src, "utf8");

      // The live address: set in the CMS (Studio & SEO), else Vercel's
      // production domain. Search engines and link previews need it whole.
      const seo = META.settings.seo as { siteUrl?: string; shareImage?: string };
      const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
      const siteUrl = (seo.siteUrl?.trim() || (vercel ? `https://${vercel}` : "")).replace(/\/+$/, "");
      const share = seo.shareImage?.trim() || "/og.jpg";
      const shareUrl = /^https?:\/\//i.test(share) || !siteUrl ? share : `${siteUrl}${share.startsWith("/") ? "" : "/"}${share}`;
      const routes = ["/", ...routeList(META)];

      fs.writeFileSync(
        path.join(dist, "robots.txt"),
        `User-agent: *\nAllow: /\nDisallow: /admin\n${siteUrl ? `\nSitemap: ${siteUrl}/sitemap.xml\n` : ""}`
      );
      if (siteUrl) {
        const today = new Date().toISOString().slice(0, 10);
        fs.writeFileSync(
          path.join(dist, "sitemap.xml"),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
            .map((r) => `  <url><loc>${escapeAttr(siteUrl + r)}</loc><lastmod>${today}</lastmod></url>`)
            .join("\n")}\n</urlset>\n`
        );
      }

      // A plain-text map of the site for AI tools (llmstxt.org), from the CMS.
      const S = META.settings as { studioName: string; email?: string; location?: string; social?: { href?: string }[] };
      const at = (r: string) => `${siteUrl}${r}`;
      const name = (r: string) => (r === "/" ? "Home" : routeMeta(r, META).title.split(" — ")[0]);
      const line = (r: string) => `- [${name(r)}](${at(r)}): ${routeMeta(r, META).description}`;
      const cases = routes.filter((r) => r.startsWith("/work/"));
      const mains = routes.filter((r) => !r.startsWith("/work/") && r !== "/privacy-policy" && r !== "/terms");
      fs.writeFileSync(
        path.join(dist, "llms.txt"),
        [
          `# ${S.studioName}`,
          "",
          `> ${routeMeta("/", META).description}`,
          "",
          [S.location ? `Based in ${S.location}.` : "", S.email ? `Contact: ${S.email}` : ""].filter(Boolean).join(" "),
          "",
          "## Pages",
          "",
          ...mains.map(line),
          ...(cases.length ? ["", "## Case studies", "", ...cases.map(line)] : []),
          "",
          "## Optional",
          "",
          ...["/privacy-policy", "/terms"].filter((r) => routes.includes(r)).map(line),
          "",
        ].join("\n")
      );

      // Who the studio is, for search engines (home page only). Social links
      // count only when they point at a profile, not a network's front page.
      const profiles = (S.social ?? [])
        .map((x) => x.href ?? "")
        .filter((h) => /^https?:\/\/[^/]+\/[^/?#]+/i.test(h));
      const orgJson = siteUrl
        ? JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: S.studioName,
            url: `${siteUrl}/`,
            logo: `${siteUrl}/icon-512.png`,
            description: routeMeta("/", META).description,
            ...(S.email ? { email: S.email } : {}),
            ...(S.location ? { address: { "@type": "PostalAddress", addressCountry: S.location } } : {}),
            ...(profiles.length ? { sameAs: profiles } : {}),
          }).replace(/</g, "\\u003c")
        : "";

      for (const route of routes) {
        const meta = routeMeta(route, META);
        const page = siteUrl ? `${siteUrl}${route}` : "";
        let html = base
          .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeAttr(meta.title)}</title>`)
          .replace(/(<meta\s+property="og:image"\s+content=")[^"]*(")/, (_m, a, b) => `${a}${escapeAttr(shareUrl)}${b}`)
          .replace(
            /<meta\s+property="og:type"[^>]*>/,
            (m) =>
              `${m}\n    <meta property="og:site_name" content="${escapeAttr(String(META.settings.seo.siteName ?? ""))}" />` +
              (page ? `\n    <meta property="og:url" content="${escapeAttr(page)}" />\n    <link rel="canonical" href="${escapeAttr(page)}" />` : "")
          )
          .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, (_m, a, b) => `${a}${escapeAttr(meta.description)}${b}`)
          .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, (_m, a, b) => `${a}${escapeAttr(meta.title)}${b}`)
          .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, (_m, a, b) => `${a}${escapeAttr(meta.description)}${b}`)
          // Icons, manifest and share image always from the site root, so they
          // resolve whichever copy of the page the host serves for a path.
          .replace(/((?:href|content)=")(?:\.\/)?(?=[\w.-]+\.(?:ico|svg|png|jpg|webmanifest)")/g, "$1/");
        const preloads = preloadsFor(route);
        if (preloads) html = html.replace("</head>", () => `${preloads}  </head>`);
        const dir = path.join(dist, ...route.split("/").filter(Boolean));
        if (route === "/") {
          fs.writeFileSync(
            src,
            orgJson ? html.replace("</head>", () => `  <script type="application/ld+json">${orgJson}</script>\n  </head>`) : html
          );
          continue;
        }
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), html);
      }
    },
  };
}

/* The opening lives in index.html so it paints before any script runs.
   Fill in its words (and whether it plays sound) from the CMS. */
function bootScreen(): Plugin {
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  return {
    name: "wingman-boot-screen",
    transformIndexHtml: {
      order: "pre",
      async handler(html) {
        const meta = await liveMetaOnce();
        const P = meta.ui.preloader as { title?: string; duration?: number };
        const secs = Number(P.duration) > 0 ? Number(P.duration) : 3;
        const words: Record<string, string> = {
          "%WM_BOOT_TITLE%": esc(P.title || meta.settings.studioName),
          "%WM_EMAIL%": esc(String(meta.settings.email ?? "")),
          // The CSS fill runs a touch shorter than the whole; the app finishes it.
          "%WM_BOOT_FILL%": `${Math.max(1.2, secs - 0.4).toFixed(2)}s`,
        };
        return html.replace(/%WM_[A-Z_]+%/g, (m) => words[m] ?? "");
      },
    },
  };
}

/* The app is one entry plus a file per page (src/pages/index.ts). Each route's
   copy of the page names its own file up front, so the browser fetches it
   alongside the entry instead of finding out about it afterwards. */
const PAGE_FILES: Record<string, string> = {
  "/": "HomePage",
  "/work": "WorkPage",
  "/services": "ServicesPage",
  "/about": "AboutPage",
  "/contact": "ContactPage",
  "/privacy-policy": "LegalPage",
  "/terms": "LegalPage",
};
const pageChunks = new Map<string, string[]>();

function rememberPageChunks(): Plugin {
  return {
    name: "wingman-page-chunks",
    apply: "build",
    generateBundle(_opts, bundle) {
      const chunks = Object.values(bundle).flatMap((f) => (f.type === "chunk" ? [f] : []));
      const already = new Set(chunks.filter((c) => c.isEntry).flatMap((c) => [c.fileName, ...c.imports]));
      for (const c of chunks) {
        const page = c.facadeModuleId?.match(/\/pages\/(\w+)\.tsx$/)?.[1];
        if (page) pageChunks.set(page, [c.fileName, ...c.imports].filter((f) => !already.has(f)));
      }
    },
  };
}
const preloadsFor = (route: string) =>
  (pageChunks.get(PAGE_FILES[route] ?? (route.startsWith("/work/") ? "CaseStudyPage" : "")) ?? [])
    .map((f) => `    <link rel="modulepreload" crossorigin href="/${f}">\n`)
    .join("");

/* The single-file plugin puts emitted files next to the page with relative
   links; the script lives in /assets instead, linked from the site root so
   every route's copy of the page (/work/havn/index.html…) finds it. */
function assetsFromRoot(): Plugin {
  return {
    name: "wingman-assets-from-root",
    apply: "build",
    enforce: "post",
    config(config) {
      config.base = "/";
      config.build = { ...config.build, assetsDir: "assets" };
      // …and it asks for everything in one script; pages are separate files here.
      const out = config.build.rollupOptions?.output;
      for (const o of Array.isArray(out) ? out : out ? [out] : []) o.inlineDynamicImports = false;
    },
  };
}

/* If the app's script is ever inlined into the page, move it to the end of
   <body> so the cover above it paints while the rest of the file arrives.
   (A script loaded from /assets stays in <head>, where it is fetched early.) */
function scriptToBodyEnd(): Plugin {
  return {
    name: "wingman-script-to-body-end",
    apply: "build",
    enforce: "post",
    generateBundle(_opts, bundle) {
      const page = Object.values(bundle).find((f) => f.type === "asset" && f.fileName.endsWith(".html"));
      if (!page || page.type !== "asset") return;
      const html = String(page.source);
      const m = html.match(/<script type="module"[^>]*>[\s\S]*?<\/script>/);
      if (!m || m.index === undefined || m.index > html.indexOf("<body")) return;
      if (/^<script[^>]*\ssrc=/.test(m[0])) return;
      const rest = html.slice(0, m.index) + html.slice(m.index + m[0].length);
      page.source = rest.replace("</body>", () => `${m[0]}\n</body>`);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  /* Styles are inlined into each page (small, and the opening needs them on
     the first frame). The app's script is a few hashed files in /assets that
     browsers cache for a year: the libraries (which rarely change), the frame
     every page shares, and one file per page, fetched as it is needed. */
  plugins: [react(), tailwindcss(), bootScreen(), viteSingleFile({ inlinePattern: ["**/*.css"] }), assetsFromRoot(), rememberPageChunks(), scriptToBodyEnd(), staticRoutes()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "react";
          if (/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(id)) return "motion";
          // What every page leans on (content, motion, routing, the small shared
          // parts): one file, not a dozen crumbs.
          if (/node_modules\/(lucide-react|clsx|tailwind-merge|class-variance-authority)\//.test(id)) return "base";
          if (/src\/(cms|motion|hooks|utils)\/|src\/(router|routes)\.ts$|src\/pages\/index\.ts$/.test(id)) return "base";
          if (/src\/components\/(CmsLink|Plate|RollingText|WingMark|StudioClock|ErrorBoundary|page\/kit|ui\/(button|magnetic|count-up))\.tsx$/.test(id)) return "base";
        },
      },
    },
  },
});
