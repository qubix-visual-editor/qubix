import path from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig, type Connect } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

function demoRoutes({ middlewares }: { middlewares: Connect.Server }) {
  middlewares.use((request, _response, next) => {
    request.url = request.url?.replace(/^\/(react|vue|angular)(?=\?|$)/, "/$1/");
    next();
  });
}

export default defineConfig(({ isSsrBuild }) => ({
  build: isSsrBuild
    ? {}
    : {
        rolldownOptions: {
          input: ["index.html", "react/index.html", "vue/index.html", "angular/index.html"].map(
            (file) => path.resolve(rootDir, file),
          ),
        },
      },
  define: {
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false,
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
  },
  plugins: [
    react(),
    tailwindcss(),
    { name: "demo-routes", configureServer: demoRoutes, configurePreviewServer: demoRoutes },
  ],
  resolve: {
    dedupe: ["vue"],
    alias: {
      "@": path.resolve(rootDir, "./src"),
      "@app": path.resolve(rootDir, "./src"),
    },
  },
  server: {
    port: 5175,
  },
}));
