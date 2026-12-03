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

const SEED_META = { settings: SEED_DOCS.settings, navigation: SEED_DOCS.navigation, projects: SEED_PROJECTS };
type Meta = typeof SEED_META;

/* At build time, use the live CMS content for page titles, descriptions and
   the list of project pages, so search engines see the latest. Falls back to
   the seed if the CMS isn't set up or can't be reached. */
async function liveMeta(): Promise<Meta> {
  const url = process.env.VITE_SUPABASE_URL || SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY || SUPABASE_ANON_KEY;
  if (!url || !key) return SEED_META;
  try {
    const headers = { apikey: key, Authorization: `Bearer ${key}` };
    const ctl = AbortSignal.timeout(8000);
    const [d, p] = await Promise.all([
      fetch(`${url}/rest/v1/site_documents?select=key,data&key=in.(settings,navigation)`, { headers, signal: ctl }),
      fetch(`${url}/rest/v1/projects?select=slug,data&published=eq.true&order=sort.asc`, { headers, signal: ctl }),
    ]);
    if (!d.ok || !p.ok) return SEED_META;
    const docs = (await d.json()) as { key: string; data: unknown }[];
    const projects = (await p.json()) as { slug: string; data: Project }[];
    const doc = (k: string) => docs.find((x) => x.key === k)?.data;
    return {
      settings: mergeDeep(SEED_DOCS.settings, doc("settings")),
      navigation: mergeDeep(SEED_DOCS.navigation, doc("navigation")),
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
      const META = await liveMeta();
      const dist = path.resolve(__dirname, "dist");
      const src = path.join(dist, "index.html");
      if (!fs.existsSync(src)) return;
      const base = fs.readFileSync(src, "utf8");
      for (const route of ["/", ...routeList(META)]) {
        const meta = routeMeta(route, META);
        const depth = route.split("/").filter(Boolean).length;
        const html = base
          .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeAttr(meta.title)}</title>`)
          .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, (_m, a, b) => `${a}${escapeAttr(meta.description)}${b}`)
          .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, (_m, a, b) => `${a}${escapeAttr(meta.title)}${b}`)
          .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, (_m, a, b) => `${a}${escapeAttr(meta.description)}${b}`)
          // Deeper folders: point icons, manifest and share image back at the root.
          .replace(/((?:href|content)=")\.\/(?=[\w.-]+\.(?:ico|svg|png|jpg|webmanifest)")/g, `$1${"../".repeat(depth)}`);
        const dir = path.join(dist, ...route.split("/").filter(Boolean));
        if (route === "/") {
          fs.writeFileSync(src, html);
          continue;
        }
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), html);
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile(), staticRoutes()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
