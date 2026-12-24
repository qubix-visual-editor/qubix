import type { BlockField, FieldType } from "../types.js";
import { isValidPropName } from "./naming.js";

export function createDefaultFields(): BlockField[] {
  return [
    {
      name: "heading",
      type: "text",
      label: "Heading",
      defaultValue: "Section heading",
    },
    {
      name: "description",
      type: "textarea",
      label: "Description",
      defaultValue: "Add a short description for this section.",
    },
  ];
}

export function validateFields(fields: BlockField[]): string | null {
  if (fields.length === 0) {
    return "At least one field is required.";
  }

  const names = new Set<string>();

  for (const field of fields) {
    if (!isValidPropName(field.name)) {
      return `Invalid field name "${field.name}". Use camelCase like "heading".`;
    }

    if (names.has(field.name)) {
      return `Duplicate field name "${field.name}".`;
    }

    names.add(field.name);

    if (!field.label.trim()) {
      return `Field "${field.name}" must have a label.`;
    }

    if (!isFieldType(field.type)) {
      return `Unsupported field type "${field.type as string}".`;
    }
  }

  return null;
}

function isFieldType(value: string): value is FieldType {
  return value === "text" || value === "textarea";
}
