import type { CreateQubixNodeFromCatalog } from "@qubix-editor/editor/runtime";
import type { QubixNode } from "@qubix-editor/editor/validation";

type LooseCreate = (
  type: string,
  props?: Record<string, unknown>,
  layout?: Record<string, unknown>,
  children?: QubixNode[],
) => QubixNode;

function asLooseCreate(create: CreateQubixNodeFromCatalog): LooseCreate {
  return create as unknown as LooseCreate;
}

/** Seeds a nestable panel: Box → Text (inline-editable on canvas). */
export function seedTextPanel(
  create: CreateQubixNodeFromCatalog,
  text: string,
  layerTitle?: string,
): QubixNode {
  const c = asLooseCreate(create);
  const box = c("box", {}, {}, [c("text", { text })]);
  return layerTitle ? { ...box, layerTitle } : box;
}

/** Loose create for cross-catalog seeds (e.g. nest shadcnButton inside Card). */
export function seedNode(
  create: CreateQubixNodeFromCatalog,
  type: string,
  props: Record<string, unknown> = {},
  children?: QubixNode[],
): QubixNode {
  return asLooseCreate(create)(type, props, {}, children);
}
