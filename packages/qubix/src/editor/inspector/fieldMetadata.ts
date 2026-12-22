import {
  EDITOR_FIELD_METADATA_KEY,
  getEditorFieldMetadata,
  type EditorFieldMetadata,
} from "../../schema/editorFields";

export function readFieldMetadata(schema: unknown): EditorFieldMetadata | undefined {
  if (!schema || typeof schema !== "object") {
    return undefined;
  }

  return (
    getEditorFieldMetadata(schema as Parameters<typeof getEditorFieldMetadata>[0]) ??
    Object.getOwnPropertyDescriptor(schema, EDITOR_FIELD_METADATA_KEY)?.value
  );
}
