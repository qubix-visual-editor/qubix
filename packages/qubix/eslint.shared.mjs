import path from "path";
import { fileURLToPath } from "url";
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactCompiler from "eslint-plugin-react-compiler";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import importPlugin from "eslint-plugin-import";

import { spacingPlugin, spacingRules } from "../../eslint-spacing.mjs";

export function qubixLint(url, { react = false, project = "tsconfig.json", scripts = false } = {}) {
  const root = path.dirname(fileURLToPath(url));
  return tseslint.config(
    { ignores: ["dist", ".turbo"] },
    {
      files: scripts ? ["**/*.{ts,tsx,mjs,js}"] : ["**/*.{ts,tsx}"],
      extends: [js.configs.recommended, ...tseslint.configs.recommended],
      languageOptions: {
        ecmaVersion: 2020,
        globals: globals.browser,
        parserOptions: {
          tsconfigRootDir: root,
        },
      },
      plugins: {
        spacing: spacingPlugin,
        ...(react && {
          "react-hooks": reactHooks,
          "react-compiler": reactCompiler,
          "react-refresh": reactRefresh,
        }),
        import: importPlugin,
      },
      settings: {
        "import/resolver": {
          typescript: {
            alwaysTryTypes: true,
            project: path.resolve(root, project),
          },
        },
      },
      rules: {
        ...(react && {
          ...reactHooks.configs.recommended.rules,
          ...reactCompiler.configs.recommended.rules,
          "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
        }),
        // Правила для неиспользуемых переменных
        "@typescript-eslint/no-unused-vars": [
          "error",
          {
            argsIgnorePattern: "^_",
            varsIgnorePattern: "^_",
            caughtErrorsIgnorePattern: "^_",
          },
        ],
        "no-unused-vars": "off",
        "import/order": [
          "error",
          {
            groups: [
              "builtin", // Встроенные модули (например, 'fs')
              "external", // Внешние зависимости (node_modules)
              "internal", // Внутренние модули через алиасы
              "parent", // Родительские директории (../)
              "sibling", // Текущая директория (./)
              "index", // index файлы и стили
              "type", // type imports
            ],
            pathGroups: [
              {
                pattern: "@/lib/**",
                group: "internal",
                position: "before",
              },
              {
                pattern: "@/**",
                group: "internal",
              },
              {
                pattern: "./*.{css,scss,sass,less,module.css,module.scss,module.sass}",
                group: "index",
                position: "after",
              },
              {
                pattern: "../*.{css,scss,sass,less,module.css,module.scss,module.sass}",
                group: "index",
                position: "after",
              },
            ],
            pathGroupsExcludedImportTypes: ["type"],
            "newlines-between": "always",
            alphabetize: {
              order: "asc",
              caseInsensitive: true,
            },
          },
        ],
        ...spacingRules,
      },
    },
    ...(scripts
      ? [
          { files: ["**/*.mjs", "vite.config.js"], languageOptions: { globals: globals.node } },
          {
            files: ["**/*.{ts,tsx,js,mjs}"],
            rules: {
              "lines-between-class-members": ["error", "always", { exceptAfterSingleLine: true }],
              "one-var": ["error", "never"],
            },
          },
        ]
      : []),
  );
}
