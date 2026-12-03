import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/* The CMS is its own small app at /admin, built next to the site so the
   public pages never download it. */
export default defineConfig({
  root: path.resolve(__dirname, "admin"),
  base: "/admin/",
  publicDir: false,
  envDir: __dirname,
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  build: {
    outDir: path.resolve(__dirname, "dist/admin"),
    emptyOutDir: true,
  },
  server: { port: 5174 },
});
