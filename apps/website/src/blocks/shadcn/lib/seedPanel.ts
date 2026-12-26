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

/** Loose create for cross-catalog seeds (e.g. nest shadcnButton inside Card). */
export function seedNode(
  create: CreateQubixNodeFromCatalog,
  type: string,
  props: Record<string, unknown> = {},
  children?: QubixNode[],
): QubixNode {
  return create(type, { props, children });
}
