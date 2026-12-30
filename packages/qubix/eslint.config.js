import path from "path";
import { fileURLToPath } from "url";
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactCompiler from "eslint-plugin-react-compiler";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import importPlugin from "eslint-plugin-import";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default tseslint.config(
  { ignores: ["dist"] },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        tsconfigRootDir: __dirname,
      },
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-compiler": reactCompiler,
      "react-refresh": reactRefresh,
      import: importPlugin,
    },
    settings: {
      "import/resolver": {
        typescript: {
          alwaysTryTypes: true,
          project: path.resolve(__dirname, "tsconfig.app.json"),
        },
      },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...reactCompiler.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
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
      "padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: "import", next: "*" },
        { blankLine: "any", prev: "import", next: "import" },
        { blankLine: "always", prev: ["const", "let", "if", "block-like", "export"], next: "*" },
        { blankLine: "any", prev: "let", next: "let" },
        {
          blankLine: "always",
          prev: "*",
          next: ["function", "class", "export", "return", "if", "const", "try", "for", "while"],
        },
        { blankLine: "always", prev: "expression", next: "*" },
        { blankLine: "any", prev: "expression", next: "expression" },
        { blankLine: "never", prev: "const", next: "const" },
      ],
    },
  },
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
