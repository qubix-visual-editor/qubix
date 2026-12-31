import tseslint from "typescript-eslint";

import { spacingPlugin, spacingRules } from "../../eslint-spacing.mjs";

function hookName(expression) {
  if (expression?.type !== "CallExpression") {
    return;
  }

  const { callee } = expression;

  return callee.type === "MemberExpression" ? callee.property.name : callee.name;
}

const hookSpacing = {
  meta: { type: "layout", fixable: "whitespace" },
  create(context) {
    const source = context.sourceCode;

    function check({ body }) {
      for (let index = 1; index < body.length; index++) {
        const previous = body[index - 1];

        const current = body[index];

        const effect = ["useEffect", "useLayoutEffect", "useInsertionEffect"].includes(
          hookName(current.expression),
        );

        if (!effect) {
          continue;
        }

        const range = [previous.range[1], current.range[0]];

        const gap = source.text.slice(...range);

        if (gap.trim() || current.loc.start.line - previous.loc.end.line === 2) {
          continue;
        }

        const whitespace = "\n\n" + " ".repeat(current.loc.start.column);

        context.report({
          node: current,
          message: "Separate statements with a blank line.",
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
    plugins: { spacing: spacingPlugin, local: { rules: { "hook-spacing": hookSpacing } } },
    rules: {
      "local/hook-spacing": "error",
      curly: ["error", "all"],
      "one-var": ["error", "never"],
      "lines-between-class-members": ["error", "always", { exceptAfterSingleLine: false }],
      ...spacingRules,
    },
  },
];
