import { copyFileSync, mkdirSync } from "fs";
import path from "path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { atRule } from "postcss";
import { visualizer } from "rollup-plugin-visualizer";
import { defineConfig, type PluginOption } from "vite";
import dts from "vite-plugin-dts";
import { libInjectCss } from "vite-plugin-lib-inject-css";

import { editorBuildDefine } from "./vite/buildInfo";
import { rollupPublicApiTypes } from "./vite/rollupPublicApiTypes";

const libEntrySources = {
  "core/index": "src/core/index.ts",
  "catalog/index": "src/catalog/index.ts",
  "integration/index": "src/integration/index.ts",
  editor: "src/editor.ts",
  "validation/index": "src/validation/index.ts",
  "runtime/index": "src/runtime/index.ts",
  "schema/index": "src/schema/index.ts",
} as const;
const isAnalyze = process.env.ANALYZE === "true";
const integrationThemeScssFiles = ["qubix-layout.scss", "qubix-responsive.scss"] as const;

function splitSelectors(selector: string) {
  const parts: string[] = [];

  let depth = 0;
  let current = "";

  for (const char of selector) {
    if (char === "(" || char === "[") depth += 1;
    else if (char === ")" || char === "]") depth = Math.max(0, depth - 1);

    if (char === "," && depth === 0) {
      if (current.trim()) parts.push(current.trim());

      current = "";

      continue;
    }

    current += char;
  }

  if (current.trim()) parts.push(current.trim());

  return parts;
}

function selectorHasCombinator(selector: string) {
  let depth = 0;

  for (const char of selector) {
    if (char === "(" || char === "[") depth += 1;
    else if (char === ")" || char === "]") depth = Math.max(0, depth - 1);
    else if (depth === 0 && (char === " " || char === ">" || char === "+" || char === "~")) {
      return true;
    }
  }

  return false;
}

// @scope styles descendants only. Portaled popovers are the scope root, so
// component classes on that root never match unless we also target :scope.
function scopeRootSelectors(selector: string) {
  return splitSelectors(selector).flatMap((part) => {
    if (part === ":scope" || part.startsWith(":scope")) return [];

    if (part === "from" || part === "to" || /^\d+(\.\d+)?%$/.test(part)) return [];

    if (selectorHasCombinator(part)) return [];

    return [`:scope:is(${part})`];
  });
}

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
  define: editorBuildDefine(),
  css: {
    postcss: {
      plugins: [
        {
          postcssPlugin: "qubix-inspector-scope",
          Once(root, { result }) {
            if (!result.opts.from?.endsWith("inspectorHero.css")) return;

            // HeroUI ships a Tailwind reset (`*` / `::backdrop`). Keep it off the
            // full-screen editor overlay so opening Properties cannot restyle the
            // tab bar, layers, catalog and selection frames.
            const scope = atRule({
              name: "scope",
              params: "([data-inspector], [data-rich-text-format-toolbar], [data-qubix-popover])",
            });

            root.walkRules((rule) => {
              rule.selector = rule.selector.replace(/:root|:host(?!-)/g, ":scope");
            });

            for (const node of [...root.nodes]) {
              if (
                node.type === "atrule" &&
                ["property", "keyframes", "font-face"].includes(node.name)
              )
                continue;

              scope.append(node);
            }

            scope.walkRules((rule) => {
              if (rule.parent?.type === "atrule" && rule.parent.name === "keyframes") return;

              const extra = scopeRootSelectors(rule.selector);

              if (extra.length) rule.selectors = [...rule.selectors, ...extra];
            });
            root.append(scope);
          },
        },
      ],
    },
  },
  plugins: [
    tailwindcss(),
    react(),
    libInjectCss(),
    copyIntegrationThemeScssPlugin(),
    dts({
      entryRoot: "src",
      outDir: "dist/lib/types",
      tsconfigPath: "./tsconfig.app.json",
      include: ["src"],
      exclude: ["**/*.test.*", "**/*.spec.*", "src/test/**"],
      afterBuild() {
        rollupPublicApiTypes(
          __dirname,
          path.resolve(__dirname, "dist/lib/types"),
          "./tsconfig.app.json",
        );
      },
    }),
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
    },
    preserveSymlinks: true,
    dedupe: ["react", "react-dom"],
  },
  optimizeDeps: {
    include: ["clsx"],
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
    cssCodeSplit: true,
    rollupOptions: {
      external: (id) => {
        const externalPackages = new Set([
          "react",
          "react-dom",
          "clsx",
          "zod",
          "@qubix-editor/locale",
        ]);

        return (
          externalPackages.has(id) ||
          id.startsWith("@tiptap/") ||
          id.startsWith("react/") ||
          id.startsWith("react-dom/") ||
          id.startsWith("use-sync-external-store/") ||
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
