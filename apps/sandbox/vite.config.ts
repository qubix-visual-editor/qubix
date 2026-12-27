import { defineConfig } from "vite";
import { collaborationConfig } from "./scripts/realtime.mjs";
import react from "@vitejs/plugin-react";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig(({ mode, command }) => {
  const { endpoint, local, target } = collaborationConfig(mode, command === "serve");
  const isAnalyze = process.env.ANALYZE === "true";

  return {
    define: { "import.meta.env.VITE_COLLAB_ENDPOINT": JSON.stringify(endpoint) },
    plugins: [
      react(),
      ...(isAnalyze
        ? [
            visualizer({
              filename: "dist/analyze/stats.html",
              template: "treemap",
              gzipSize: true,
              brotliSize: true,
            }),
            visualizer({
              filename: "dist/analyze/stats.json",
              template: "raw-data",
              gzipSize: true,
              brotliSize: true,
            }),
          ]
        : []),
    ],
    server: {
      port: 5174,
      proxy: local ? { "/collaboration": { target, ws: true } } : undefined,
    },
  };
});
