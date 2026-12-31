import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

import { defineConfig } from "vite";

const entries = {
  index: "core",
  catalog: "catalog",
  schema: "schema",
  validation: "validation",
  integration: "native",
};
const outDir = resolve("../core/dist");

export default defineConfig({
  resolve: { alias: { "@": resolve("src") } },
  build: {
    outDir,
    emptyOutDir: true,
    lib: {
      entry: Object.fromEntries(
        Object.entries(entries).map(([name, dir]) => [name, resolve("src", dir, "index.ts")]),
      ),
      formats: ["es", "cjs"],
      fileName: (format, name) => name + (format === "es" ? ".js" : ".cjs"),
    },
    rollupOptions: { external: /^(zod(\/|$)|@qubix-editor\/locale)/ },
  },
  plugins: [
    {
      name: "public-types",
      closeBundle() {
        for (const dir of Object.values(entries)) {
          mkdirSync(resolve(outDir, dir), { recursive: true });
          copyFileSync(
            resolve("dist/lib/types", dir, "index.d.ts"),
            resolve(outDir, dir, "index.d.ts"),
          );
        }
      },
    },
  ],
});
