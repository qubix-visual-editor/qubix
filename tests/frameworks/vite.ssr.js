import { existsSync } from "node:fs";

import { defineConfig } from "vite";

const plugins = existsSync("App.svelte")
  ? [(await import("@sveltejs/vite-plugin-svelte")).svelte()]
  : [];

export default defineConfig({
  plugins,
  ssr: { noExternal: [/^@qubix-editor\/(react|editor|vue|svelte|core)(\/|$)/] },
  build: { target: "node22", outDir: "server" },
});
