const constSpacing = {
  meta: { type: "layout", fixable: "whitespace" },
  create(context) {
    const source = context.sourceCode;

    return {
      'VariableDeclaration[kind="const"][declare!=true] + VariableDeclaration[kind="const"][declare!=true]'(
        node,
      ) {
        const previous = source.getTokenBefore(node);
        const isFunction = node.declarations.some(
          ({ init }) =>
            init?.type === "ArrowFunctionExpression" || init?.type === "FunctionExpression",
        );
        const range = [previous.range[1], node.range[0]];
        const gap = source.text.slice(...range);

        if (gap.trim()) return;

        const lines = node.loc.start.line - previous.loc.end.line;

        if (isFunction ? lines >= 2 : lines <= 1) return;

        const indent = " ".repeat(node.loc.start.column);

        context.report({
          node,
          message: isFunction
            ? "Add a blank line before a const function."
            : "Group adjacent constants.",
          fix: (fixer) => fixer.replaceTextRange(range, (isFunction ? "\n\n" : "\n") + indent),
        });
      },
    };
  },
};

export const spacingPlugin = { rules: { "const-spacing": constSpacing } };

export const spacingRules = {
  "spacing/const-spacing": "error",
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
    { blankLine: "any", prev: "const", next: "const" },
  ],
};
