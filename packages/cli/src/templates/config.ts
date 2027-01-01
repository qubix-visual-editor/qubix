import type { BlockField } from "../types.js";
import { toCamelCase } from "../utils/naming.js";

function escapeTsString(value: string): string {
  return JSON.stringify(value);
}

function renderFieldDefinition(field: BlockField): string {
  const defaultValue = escapeTsString(field.defaultValue);

  if (field.type === "textarea") {
    return `  ${field.name}: field.textarea({
    label: ${escapeTsString(field.label)},
    default: ${defaultValue},
  }),`;
  }

  return `  ${field.name}: field.text({
    label: ${escapeTsString(field.label)},
    default: ${defaultValue},
  }),`;
}

export function renderConfigTemplate(
  blockName: string,
  fields: BlockField[],
  adapter = "editor",
): string {
  const catalogPropsName = `${toCamelCase(blockName)}CatalogProps`;
  const propsTypeName = `${blockName}Props`;
  const fieldLines = fields.map(renderFieldDefinition).join("\n");

  return `import { field, type InferPropsFromFieldDefinitions } from "@qubix-editor/${adapter}/schema";

export const ${catalogPropsName} = {
${fieldLines}
} as const;

export type ${propsTypeName} = InferPropsFromFieldDefinitions<typeof ${catalogPropsName}>;
`;
}
