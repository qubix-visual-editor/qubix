import * as z from "zod/mini";

import { applySlotChildLayerTitles } from "../lib/normalizeSlotChildLayerTitles";
import { generateId } from "../shared/ids";
import { qubixNodeSchema, type QubixNode } from "../validation";

import type { SlotCatalogMetadata } from "../lib/slotChildTitles";

// A data-only catalog can have a widened string discriminator. Extract
// would otherwise turn every literal insertion into never.
export type CatalogNode<
  Node extends QubixNode,
  Type extends Node["type"],
> = string extends Node["type"] ? Node & { type: Type } : Extract<Node, { type: Type }>;

export type CreateQubixNodeFromCatalog<Node extends QubixNode = QubixNode> = <
  Type extends Node["type"],
>(
  type: Type,
  props?: Partial<CatalogNode<Node, Type>["props"]>,
  layout?: Node["layout"],
  children?: Node[],
) => CatalogNode<Node, Type>;

export type DefaultChildrenFactory<Node extends QubixNode = QubixNode> = (
  createQubixNode: CreateQubixNodeFromCatalog<Node>,
) => Node[];

export type DocumentCatalogItem<
  Node extends QubixNode = QubixNode,
  Type extends Node["type"] = Node["type"],
> = {
  type: Type;

  schema: z.ZodMiniObject;
  validateSchema?: z.ZodMiniType;
  defaultProps: Partial<CatalogNode<Node, Type>["props"]>;
  createQubixNode?: () => CatalogNode<Node, Type>;
  defaultChildren?: DefaultChildrenFactory<Node>;
  editor?: { slot?: SlotCatalogMetadata };
};

export function createQubixNodeFactory<Node extends QubixNode = QubixNode>(
  catalog: DocumentCatalogItem<Node>[],
): CreateQubixNodeFromCatalog<Node> {
  const catalogByType = Object.fromEntries(catalog.map((item) => [item.type, item])) as Record<
    Node["type"],
    DocumentCatalogItem<Node>
  >;
  const creatingWithCustom = new Set<Node["type"]>();

  const createQubixNode = <Type extends Node["type"]>(
    type: Type,
    props: Partial<CatalogNode<Node, Type>["props"]> = {},
    layout: Node["layout"] = {},
    children?: Node[],
  ): CatalogNode<Node, Type> => {
    const item = catalogByType[type];
    const defaultProps = (item?.defaultProps as Partial<CatalogNode<Node, Type>["props"]>) ?? {};
    const canUseCustomCreate = item?.createQubixNode && !creatingWithCustom.has(type);
    let customBlock: CatalogNode<Node, Type> | undefined;

    if (canUseCustomCreate) {
      creatingWithCustom.add(type);
      try {
        customBlock = item.createQubixNode?.() as CatalogNode<Node, Type> | undefined;
      } finally {
        creatingWithCustom.delete(type);
      }
    }

    const propsWithChildren = props as Partial<CatalogNode<Node, Type>["props"]> & {
      children?: Node[];
    };

    const baseProps =
      (customBlock?.props as Partial<CatalogNode<Node, Type>["props"]> | undefined) ?? {};
    let resolvedChildren = children ?? propsWithChildren.children ?? customBlock?.children;

    if (resolvedChildren === undefined && item?.defaultChildren) {
      resolvedChildren = item.defaultChildren(createQubixNode);
    } else if (resolvedChildren === undefined && item?.editor?.slot) {
      resolvedChildren = [createQubixNode("box" as Node["type"])];
    }

    const block = applySlotChildLayerTitles(
      {
        ...(customBlock ?? {}),
        id: customBlock?.id ?? generateId(),
        type,
        props: { ...defaultProps, ...baseProps, ...props },
        layout: { ...(customBlock?.layout ?? {}), ...layout },
        children: resolvedChildren,
      } as CatalogNode<Node, Type>,
      item?.editor?.slot?.titlePrefix,
    );

    if (block.children === undefined) {
      delete block.children;
    }

    return block;
  };

  return createQubixNode;
}

export function createQubixNodeSchemaFromCatalog<Node extends QubixNode>(
  catalog: DocumentCatalogItem<Node>[],
): z.ZodMiniType<Node> {
  if (catalog.length === 0) {
    throw new Error("Catalog must include at least one block type");
  }

  let blockSchema!: z.ZodMiniType<Node>;

  if (catalog.length === 1) {
    const [singleItem] = catalog;

    blockSchema = z.extend(qubixNodeSchema, {
      type: z.literal(singleItem.type),
      props: singleItem.validateSchema ?? singleItem.schema,
      children: z.optional(z.lazy(() => z.array(blockSchema))),
    }) as z.ZodMiniType<Node>;

    return blockSchema;
  }

  const blockVariants = catalog.map((item) =>
    z.extend(qubixNodeSchema, {
      type: z.literal(item.type),
      props: item.validateSchema ?? item.schema,
      children: z.optional(z.lazy(() => z.array(blockSchema))),
    }),
  );

  blockSchema = z.discriminatedUnion("type", [
    blockVariants[0],
    blockVariants[1],
    ...blockVariants.slice(2),
  ]) as z.ZodMiniType<Node>;

  return blockSchema;
}
