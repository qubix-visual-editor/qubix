import path from "path";
import { fileURLToPath } from "url";
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactCompiler from "eslint-plugin-react-compiler";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import importPlugin from "eslint-plugin-import";
import effectorPlugin from "eslint-plugin-effector";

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
      effector: effectorPlugin,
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
      ...effectorPlugin.configs.recommended.rules,
      // Отключаем проблемное правило effector, несовместимое с ESLint 9
      "effector/no-duplicate-on": "off",
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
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
              pattern: "@/features/**",
              group: "internal",
              position: "before",
            },
            {
              pattern: "@/ui/**",
              group: "internal",
              position: "before",
            },
            {
              pattern: "@/**",
              group: "internal",
            },
            {
              pattern:
                "./*.{css,scss,sass,less,module.css,module.scss,module.sass}",
              group: "index",
              position: "after",
            },
            {
              pattern:
                "../*.{css,scss,sass,less,module.css,module.scss,module.sass}",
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
    },
  }
);
