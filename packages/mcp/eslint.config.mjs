import tseslint from "typescript-eslint";

import { spacingPlugin, spacingRules } from "../../eslint-spacing.mjs";

export default [
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      parserOptions: { tsconfigRootDir: import.meta.dirname },
    },
    plugins: { spacing: spacingPlugin },
    rules: {
      curly: "error",
      "one-var": ["error", "never"],
      ...spacingRules,
    },
  },
];
