import tseslint from "typescript-eslint";

import { qubixLint } from "./eslint.shared.mjs";

export default tseslint.config(
  ...qubixLint(import.meta.url, { react: true, project: "tsconfig.app.json" }),
  {
    files: [
      "src/editor/core/**/*.ts",
      "src/core/**/*.ts",
      "src/document/**/*.ts",
      "src/catalog/{documentCatalog,validate}.ts",
      "src/validation/**/*.ts",
      "src/schema/**/*.ts",
    ],
    ignores: ["**/*.test.*"],
    rules: {
      "no-restricted-globals": ["error", "window", "document", "navigator"],
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "react",
              allowTypeImports: true,
              message: "Only type imports are allowed in field metadata.",
            },
          ],
          patterns: [
            {
              group: [
                "react/*",
                "react-dom",
                "react-dom/*",
                "**/integration",
                "**/integration/**",
                "**/runtime/**",
                "**/provider/**",
                "**/react/**",
                "**/*.css",
                "**/*.scss",
              ],
              message: "Keep document and headless modules independent of UI and rendering.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/runtime/**/*.{ts,tsx}", "src/integration/**/*.{ts,tsx}", "src/catalog/**/*.ts"],
    ignores: ["**/*.test.*", "src/catalog/{documentCatalog,validate}.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "**/editor/core/**",
                "**/editor/inspector/**",
                "**/editor/panels/**",
                "@heroui/*",
                "@tiptap/*",
              ],
              message: "Keep editor code behind the lazy import.",
            },
          ],
        },
      ],
    },
  },
);
