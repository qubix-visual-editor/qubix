import tseslint from "typescript-eslint";

function hookName(expression) {
  if (expression?.type !== "CallExpression") {
    return;
  }

  const { callee } = expression;

  return callee.type === "MemberExpression" ? callee.property.name : callee.name;
}

function hookDeclaration(statement) {
  return statement.kind === "const" && /^use[A-Z]/.test(hookName(statement.declarations[0].init));
}

const hookSpacing = {
  meta: { type: "layout", fixable: "whitespace" },
  create(context) {
    const source = context.sourceCode;

    function check({ body }) {
      for (let index = 1; index < body.length; index++) {
        const previous = body[index - 1];

        const current = body[index];

        const constants = previous.kind === "const" && current.kind === "const";

        const effect = ["useEffect", "useLayoutEffect", "useInsertionEffect"].includes(
          hookName(current.expression),
        );

        if (!constants && !effect) {
          continue;
        }

        const grouped = hookDeclaration(previous) && hookDeclaration(current);

        const range = [previous.range[1], current.range[0]];

        const gap = source.text.slice(...range);

        if (gap.trim() || current.loc.start.line - previous.loc.end.line === (grouped ? 1 : 2)) {
          continue;
        }

        const whitespace = (grouped ? "\n" : "\n\n") + " ".repeat(current.loc.start.column);

        context.report({
          node: current,
          message: grouped ? "Group adjacent hooks." : "Separate statements with a blank line.",
          fix: (fixer) => fixer.replaceTextRange(range, whitespace),
        });
      }
    }

    return { BlockStatement: check, Program: check };
  },
};

export default [
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { tsconfigRootDir: import.meta.dirname },
    },
    plugins: { local: { rules: { "hook-spacing": hookSpacing } } },
    rules: {
      "local/hook-spacing": "error",
      curly: ["error", "all"],
      "one-var": ["error", "never"],
      "lines-between-class-members": ["error", "always", { exceptAfterSingleLine: false }],
      "padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: "import", next: "*" },
        { blankLine: "any", prev: "import", next: "import" },
        { blankLine: "always", prev: ["const", "let", "if", "block-like", "export"], next: "*" },
        { blankLine: "any", prev: "let", next: "let" },
        {
          blankLine: "always",
          prev: "*",
          next: ["function", "class", "export", "return", "if", "const", "try", "for"],
        },
        { blankLine: "any", prev: "const", next: "const" },
      ],
    },
  },
];
