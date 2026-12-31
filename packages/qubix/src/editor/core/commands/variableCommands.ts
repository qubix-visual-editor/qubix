import {
  saveVariable as savePageVariable,
  removeVariable as removePageVariable,
  variableName,
  type VariableDraft,
} from "../../../document/variables";

import type { CommandContext } from "./context";
import type { QubixNode } from "../../../validation";
import type { Result } from "../types";

export function createVariableCommands<Node extends QubixNode>(context: CommandContext<Node>) {
  const { getConfig, failure, closed, commit } = context;

  const missingVariable = (name: string) => failure("missing", "Unknown variable: " + name);

  function saveVariable(variable: VariableDraft): Result {
    if (context.disposed) {
      return closed;
    }

    const { name, original } = variable;
    const page = getConfig();

    if (!variableName.test(name)) {
      return failure("invalid", "Invalid variable name");
    }

    if (original !== undefined) {
      const variables = page.vars ?? {};

      if (!Object.hasOwn(variables, original)) {
        return missingVariable(original);
      }

      if (original !== name && Object.hasOwn(variables, name)) {
        return failure("invalid", "Variable already exists");
      }
    }

    return commit(savePageVariable(page, variable));
  }

  function removeVariable(name: string): Result {
    if (context.disposed) {
      return closed;
    }

    const page = getConfig();

    if (!Object.hasOwn(page.vars ?? {}, name)) {
      return missingVariable(name);
    }

    return commit(removePageVariable(page, name));
  }

  return { saveVariable, removeVariable };
}
