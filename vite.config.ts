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

const SEED_META = { settings: SEED_DOCS.settings, navigation: SEED_DOCS.navigation, projects: SEED_PROJECTS };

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
    closeBundle() {
      const dist = path.resolve(__dirname, "dist");
      const src = path.join(dist, "index.html");
      if (!fs.existsSync(src)) return;
      const base = fs.readFileSync(src, "utf8");
      for (const route of ["/", ...routeList(SEED_META)]) {
        const meta = routeMeta(route, SEED_META);
        const depth = route.split("/").filter(Boolean).length;
        const html = base
          .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeAttr(meta.title)}</title>`)
          .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, (_m, a, b) => `${a}${escapeAttr(meta.description)}${b}`)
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
