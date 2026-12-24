import { GRID_COLUMNS_COUNT_VALUES } from "@/validation";

import { field } from "./editorFields";

export function createGridColumnsCountField(when?: Parameters<typeof field.select>[0]["when"]) {
  return field.select({
    label: "Column count",
    options: GRID_COLUMNS_COUNT_VALUES,
    when,
  });
}
