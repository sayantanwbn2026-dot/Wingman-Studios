import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/* The CMS is its own small app at /admin, built next to the site so the
   public pages never download it. The invoice tools (PDF and Word writers,
   the document typeface) are files of their own, fetched when first used. */
export default defineConfig({
  root: path.resolve(__dirname, "admin"),
  base: "/admin/",
  publicDir: false,
  envDir: __dirname,
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  build: {
    outDir: path.resolve(__dirname, "dist/admin"),
    emptyOutDir: true,
    // Fonts stay files: the PDF and Word writers need their real bytes.
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1200,
  },
  server: { port: 5174 },
});
