import { existsSync } from "node:fs";

import { defineConfig } from "vite";

const plugins = existsSync("App.svelte")
  ? [(await import("@sveltejs/vite-plugin-svelte")).svelte()]
  : [];

export default defineConfig(({ mode }) => ({
  plugins: [
    ...plugins,
    {
      name: "check-public-page",
      generateBundle(_, bundle) {
        const seen = new Set();

        function visit(chunk) {
          if (!chunk || chunk.type !== "chunk" || seen.has(chunk.fileName)) return;

          seen.add(chunk.fileName);

          for (const id of Object.keys(chunk.modules)) {
            if (
              mode === "published" &&
              /\/(?:adapter\/editorHost|(?:vue|angular|svelte)\/dist\/editor)\.js$/.test(id)
            )
              throw Error("Editor controls in published build: " + id);

            if (/node_modules\/(react|react-dom|@tiptap|@qubix-editor\/overlay)\//.test(id))
              throw Error("Editor dependency in public entry: " + id);
          }

          for (const name of chunk.imports) visit(bundle[name]);
        }

        for (const chunk of Object.values(bundle))
          if (mode === "published" || chunk.isEntry) visit(chunk);
      },
    },
  ],
}));
