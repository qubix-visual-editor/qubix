import { copyFileSync } from "node:fs";
import { resolve } from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { libInjectCss } from "vite-plugin-lib-inject-css";

import base from "./vite.config";

const outDir = resolve("../overlay/dist");

export default defineConfig({
  css: base.css,
  define: { ...base.define, "process.env.NODE_ENV": '"production"' },
  resolve: { ...base.resolve, preserveSymlinks: false },
  plugins: [
    tailwindcss(),
    react(),
    libInjectCss(),
    {
      name: "overlay-types",
      closeBundle() {
        copyFileSync("../overlay/src/index.d.ts", resolve(outDir, "index.d.ts"));
      },
    },
  ],
  build: {
    outDir,
    emptyOutDir: true,
    cssCodeSplit: true,
    lib: {
      entry: resolve("../overlay/src/index.tsx"),
      formats: ["es"],
      fileName: () => "index.js",
    },
    rollupOptions: { external: ["@qubix-editor/locale"] },
  },
});
