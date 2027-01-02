import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig, type Connect } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

async function publishedEditorVersion() {
  try {
    const response = await fetch("https://registry.npmjs.org/@qubix-editor%2feditor/latest", {
      signal: AbortSignal.timeout(3000),
    });

    if (response.ok) {
      const { version } = await response.json();

      if (typeof version === "string" && version) return version;
    }
  } catch {
    // Offline builds can still use the most recent release tag.
  }

  try {
    const tag = execFileSync("git", ["describe", "--tags", "--abbrev=0", "--match", "v[0-9]*"], {
      cwd: rootDir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();

    return /^v\d+\.\d+\.\d+$/.test(tag) ? tag.slice(1) : "";
  } catch {
    return "";
  }
}

async function editorVersion(command: string, ssr: boolean) {
  // The client and prerender run in separate processes. Resolve the release only once.
  const file = path.resolve(rootDir, "node_modules/.tmp/editor-version");

  if (ssr) return readFile(file, "utf8");

  const version = await publishedEditorVersion();

  if (command === "build") {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, version);
  }

  return version;
}

function demoRoutes({ middlewares }: { middlewares: Connect.Server }) {
  middlewares.use((request, _response, next) => {
    request.url = request.url?.replace(/^\/(react|vue|angular|svelte)(?=\?|$)/, "/$1/");
    next();
  });
}

export default defineConfig(async ({ command, mode, isSsrBuild }) => ({
  build: isSsrBuild
    ? {}
    : {
        rolldownOptions: {
          input: [
            "index.html",
            "react/index.html",
            "vue/index.html",
            "angular/index.html",
            "svelte/index.html",
          ].map((file) => path.resolve(rootDir, file)),
        },
      },
  define: {
    ...(mode !== "test" && {
      "import.meta.env.VITE_EDITOR_VERSION": JSON.stringify(
        await editorVersion(command, !!isSsrBuild),
      ),
    }),
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false,
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
  },
  plugins: [
    react(),
    svelte(),
    tailwindcss(),
    { name: "demo-routes", configureServer: demoRoutes, configurePreviewServer: demoRoutes },
  ],
  resolve: {
    dedupe: ["vue", "svelte"],
    alias: {
      "@": path.resolve(rootDir, "./src"),
      "@app": path.resolve(rootDir, "./src"),
    },
  },
  server: {
    port: 5175,
  },
}));
