import { readFileSync, copyFileSync, mkdirSync, writeFileSync } from "fs";
import path from "path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { type OutputAsset } from "rollup";
import { visualizer } from "rollup-plugin-visualizer";
import { defineConfig, type PluginOption } from "vite";
import dts from "vite-plugin-dts";
import { libInjectCss } from "vite-plugin-lib-inject-css";
import svgr from "vite-plugin-svgr";

import { rollupPublicApiTypes } from "./vite/rollupPublicApiTypes";

const packageJson = JSON.parse(readFileSync("./package.json", "utf-8"));
const libEntrySources = {
  "catalog/index": "src/catalog/index.ts",
  "integration/index": "src/integration/index.ts",
  editor: "src/editor.ts",
  "editor-styles": "src/editor-styles.ts",
  "validation/index": "src/validation/index.ts",
  "runtime/index": "src/runtime/index.ts",
  "schema/index": "src/schema/index.ts",
} as const;
const isAnalyze = process.env.ANALYZE === "true";

const stripCjsCssRequiresPlugin = (): PluginOption => ({
  name: "strip-cjs-css-requires",
  generateBundle(_, bundle) {
    const cssRequirePattern = /require\((["'])\.\/assets\/[^"']+\.css\1\);?/g;

    for (const artifact of Object.values(bundle)) {
      if (artifact.type !== "chunk" || !artifact.fileName.endsWith(".cjs")) {
        continue;
      }

      artifact.code = artifact.code.replace(cssRequirePattern, "");
    }
  },
});

const publishEditorCssPlugin = (): PluginOption => ({
  name: "publish-editor-css",
  writeBundle(options, bundle) {
    const cssAssets = Object.values(bundle).filter(
      (artifact): artifact is OutputAsset =>
        artifact.type === "asset" && artifact.fileName.endsWith(".css"),
    );

    if (cssAssets.length === 0) {
      throw new Error("[publish-editor-css] Editor CSS asset was not generated.");
    }

    const mergedCss = cssAssets
      .sort((left, right) => right.source.length - left.source.length)
      .map((asset) => asset.source)
      .join("\n");

    const destFile = path.resolve(options.dir ?? "dist/lib", "editor.css");
    writeFileSync(destFile, mergedCss);
  },
});

const integrationThemeScssFiles = ["qubix-layout.scss", "qubix-responsive.scss"] as const;

const copyIntegrationThemeScssPlugin = (): PluginOption => ({
  name: "copy-integration-theme-scss",
  writeBundle() {
    const sourceDir = path.resolve(__dirname, "src/integration/theme");
    const destDir = path.resolve(__dirname, "dist/lib/integration/theme");

    mkdirSync(destDir, { recursive: true });

    for (const fileName of integrationThemeScssFiles) {
      copyFileSync(path.join(sourceDir, fileName), path.join(destDir, fileName));
    }
  },
});

// https://vite.dev/config/
export default defineConfig({
  define: {
    __VERSION__: JSON.stringify(packageJson.version),
  },
  plugins: [
    tailwindcss(),
    react({
      babel: {
        plugins: [
          [
            "effector/babel-plugin",
            {
              factories: ["@withease/factories"],
            },
          ],
        ],
      },
    }),
    svgr(),
    libInjectCss(),
    publishEditorCssPlugin(),
    copyIntegrationThemeScssPlugin(),
    dts({
      entryRoot: "src",
      outDir: "dist/lib/types",
      tsconfigPath: "./tsconfig.app.json",
      include: ["src"],
      exclude: [
        "**/*.test.*",
        "**/*.spec.*",
        "src/App/App.tsx",
        "src/renderEditor.tsx",
        "src/editor-styles.ts",
        "src/test/**",
      ],
      afterBuild() {
        rollupPublicApiTypes(
          __dirname,
          path.resolve(__dirname, "dist/lib/types"),
          "./tsconfig.app.json",
        );
      },
    }),
    stripCjsCssRequiresPlugin(),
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
  ] as PluginOption[],
  resolve: {
    alias: {
      "@qubix-editor/editor/catalog": path.resolve(__dirname, "./src/catalog/index.ts"),
      "@": path.resolve(__dirname, "./src"),
      "@/lib": path.resolve(__dirname, "./src/lib"),
      "@/features": path.resolve(__dirname, "./src/features"),
      "@/ui": path.resolve(__dirname, "./src/ui"),
    },
    preserveSymlinks: true,
    dedupe: ["react", "react-dom"],
  },
  optimizeDeps: {
    include: ["clsx"],
  },
  css: {
    preprocessorOptions: {
      scss: {
        loadPaths: [path.resolve(__dirname, "./src/features/Editor/styles")],
      },
    },
  },
  build: {
    lib: {
      entry: Object.fromEntries(
        Object.entries(libEntrySources).map(([entryName, entryPath]) => [
          entryName,
          path.resolve(__dirname, entryPath),
        ]),
      ),
    },
    assetsInlineLimit: 0,
    cssCodeSplit: false,
    rollupOptions: {
      external: (id) => {
        const externalPackages = new Set([
          "react",
          "react-dom",
          "clsx",
          "effector",
          "effector-react",
          "zod",
          "@qubix-editor/locale",
        ]);

        return (
          externalPackages.has(id) ||
          id.startsWith("react/") ||
          id.startsWith("react-dom/") ||
          id.startsWith("zod/") ||
          id.startsWith("@qubix-editor/locale/")
        );
      },
      output: [
        {
          format: "es",
          entryFileNames: "[name].js",
          assetFileNames: "assets/[name]-[hash][extname]",
        },
        {
          format: "cjs",
          entryFileNames: "[name].cjs",
          assetFileNames: "assets/[name]-[hash][extname]",
          exports: "named",
        },
      ],
    },
    outDir: "dist/lib",
    sourcemap: false,
  },
});
