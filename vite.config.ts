import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* The build is a single self-contained index.html. Copying it to
   about/index.html (with its own title and description) lets /about load
   directly on any static host, with or without SPA fallbacks. */
function aboutPage(): Plugin {
  return {
    name: "wingman-about-page",
    apply: "build",
    closeBundle() {
      const dist = path.resolve(__dirname, "dist");
      const src = path.join(dist, "index.html");
      if (!fs.existsSync(src)) return;
      const html = fs
        .readFileSync(src, "utf8")
        .replace(/<title>[\s\S]*?<\/title>/, "<title>About — Wingman Studio</title>")
        .replace(
          /(<meta\s+name="description"\s+content=")[^"]*(")/,
          "$1Wingman Studio is a small web, brand and growth studio in India: founded in 2026 by two founders who work on every project. Our story and the people behind the work.$2"
        )
        // One folder deeper: point icons, manifest and share image back at the root.
        .replace(/((?:href|content)=")\.\/(?=[\w.-]+\.(?:ico|svg|png|jpg|webmanifest)")/g, "$1../");
      fs.mkdirSync(path.join(dist, "about"), { recursive: true });
      fs.writeFileSync(path.join(dist, "about", "index.html"), html);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile(), aboutPage()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
