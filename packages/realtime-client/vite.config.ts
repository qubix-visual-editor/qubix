import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: { entry: "src/index.ts", formats: ["es"], fileName: () => "index.js" },
    rollupOptions: {
      external: /^(@|react|yjs|y-protocols|fractional-indexing)/,
      output: { inlineDynamicImports: false },
    },
  },
});
