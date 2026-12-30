import tseslint from "typescript-eslint";

export default [
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      parserOptions: { tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      curly: "error",
      "one-var": ["error", "never"],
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
];
