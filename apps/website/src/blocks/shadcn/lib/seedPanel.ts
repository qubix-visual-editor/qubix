import type { CreateQubixNodeFromCatalog } from "@qubix-editor/editor/runtime";
import type { QubixNode } from "@qubix-editor/editor/validation";

/** Seeds a nestable panel: Box → Text (inline-editable on canvas). */
export function seedTextPanel(
  create: CreateQubixNodeFromCatalog,
  text: string,
  layerTitle?: string,
): QubixNode {
  const box = create("box", { children: [create("text", { props: { text } })] });

  return layerTitle ? { ...box, layerTitle } : box;
}
