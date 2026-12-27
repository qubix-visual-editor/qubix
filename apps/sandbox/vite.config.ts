import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import { realtime } from "./scripts/realtime.mjs";
import react from "@vitejs/plugin-react";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig(({ mode }) => {
  const { COLLAB_PROXY_TARGET } = loadEnv(mode, process.cwd(), "COLLAB_");

  const isAnalyze = process.env.ANALYZE === "true";

  return {
    define: { "import.meta.env.REALTIME": JSON.stringify(realtime) },
    resolve: {
      alias: realtime
        ? {
            "virtual:realtime": fileURLToPath(
              new URL("../../packages/realtime-client/src/index.ts", import.meta.url),
            ),
          }
        : { "virtual:realtime": fileURLToPath(new URL("./src/standalone.ts", import.meta.url)) },
    },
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
      proxy:
        realtime && COLLAB_PROXY_TARGET
          ? { "/collaboration": { target: COLLAB_PROXY_TARGET, ws: true } }
          : undefined,
    },
  };
});
