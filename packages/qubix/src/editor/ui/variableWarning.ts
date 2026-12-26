import { t } from "@qubix-editor/locale";

import { missingVariables } from "../../document/variables";

export function variableWarning(value: unknown, vars?: Record<string, string>) {
  const missing = missingVariables(value, vars);

  if (!missing.size) return;

  return t("variables.error", { names: [...missing.keys()].join(", ") });
}
