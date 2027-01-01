import { defineConfig } from "vite";

export default defineConfig({
  ssr: { noExternal: [/^@qubix-editor\/(react|editor|vue|core)(\/|$)/] },
  build: { target: "node22", outDir: "server" },
});
