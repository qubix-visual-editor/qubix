import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig(() => {
  const isAnalyze = process.env.ANALYZE === "true";

  return {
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
    },
  };
});
