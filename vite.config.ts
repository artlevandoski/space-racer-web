import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as { version: string };

export default defineConfig({
  // Relative paths so the build works from any folder or subpath (GitHub Pages, itch.io, ...).
  base: "./",
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  server: { port: 8138, strictPort: true },
  preview: { port: 8139, strictPort: true },
  build: {
    outDir: "dist",
    assetsInlineLimit: 0,
  },
});
