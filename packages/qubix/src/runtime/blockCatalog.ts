import React, { type JSX, type ReactNode } from "react";
import * as z from "zod/mini";

import { type ComponentsMap } from "../integration";
import { generateId } from "../integration/utils";
import { applySlotChildLayerTitles } from "../lib/normalizeSlotChildLayerTitles";
import { type SlotCatalogMetadata } from "../lib/slotChildTitles";
import {
  createSchemaAndDefaultsFromFields,
  type FieldDefinitionsMap,
  type InferPropsFromFieldDefinitions,
} from "../schema/editorFields";
import { type QubixNode } from "../validation";
import { qubixNodeSchema } from "../validation";

import catalogStyles from "./catalog.module.scss";

export type CreateQubixNodeFromCatalog<Node extends QubixNode = QubixNode> = <
  Type extends Node["type"],
>(
  type: Type,
  props?: Partial<Extract<Node, { type: Type }>["props"]>,
  layout?: Node["layout"],
  children?: Node[],
) => Extract<Node, { type: Type }>;

export type DefaultChildrenFactory<Node extends QubixNode = QubixNode> = (
  createQubixNode: CreateQubixNodeFromCatalog<Node>,
) => Node[];

export type CatalogTemplateDefinition<Node extends QubixNode = QubixNode> = {
  id: string;
  title: string;
  description?: string;
  kind?: "section" | "page";
  blocks: (createQubixNode: CreateQubixNodeFromCatalog<Node>) => Node[];
};

type BlockEditorMetadata<Node extends QubixNode = QubixNode> = {
  name: string;
  description: string;
  layerIcon: JSX.Element;
  getLayerName?: (block: Node) => string;
  slot?: SlotCatalogMetadata;
};

export type QubixNodeCatalogItem<
  Node extends QubixNode = QubixNode,
  Type extends Node["type"] = Node["type"],
> = {
  type: Type;
  component: ComponentsMap<Node>[Type];
  schema: z.ZodMiniObject;
  validateSchema?: z.ZodMiniType;
  defaultProps: Partial<Extract<Node, { type: Type }>["props"]>;
  createQubixNode?: () => Extract<Node, { type: Type }>;
  defaultChildren?: DefaultChildrenFactory<Node>;
  editor: BlockEditorMetadata<Node>;
};

type InferCatalogBlock<TCatalog> = TCatalog extends readonly QubixNodeCatalogItem<infer Node>[]
  ? Node
  : never;

type InferMergedCatalogBlock<TCatalogs extends readonly (readonly unknown[])[]> = InferCatalogBlock<
  TCatalogs[number]
>;

type DefineBlockConfig<
  Node extends QubixNode = QubixNode,
  Type extends Node["type"] = Node["type"],
> = Omit<QubixNodeCatalogItem<Node, Type>, "createQubixNode"> & {
  createQubixNode?: () => Extract<Node, { type: Type }>;
};

type BivariantComponent<Props> = {
  bivarianceHack: (props: Props) => ReactNode | JSX.Element | null;
}["bivarianceHack"];

type BlockDefinitionInput = {
  name: string;
  description?: string;
  layerIcon?: JSX.Element;
  getLayerName?: (block: QubixNode) => string;
  slot?: SlotCatalogMetadata;
  component: BivariantComponent<Record<string, unknown>>;
  props: FieldDefinitionsMap;
  validateSchema?: z.ZodMiniType;
  createQubixNode?: () => QubixNode;
  defaultChildren?: DefaultChildrenFactory<QubixNode>;
};

type BlockDefinitionsMap = Record<string, BlockDefinitionInput>;

type InferBlocks<TDefinitions extends BlockDefinitionsMap> = {
  [K in keyof TDefinitions & string]: QubixNode<
    K,
    InferPropsFromFieldDefinitions<TDefinitions[K]["props"]>
  >;
}[keyof TDefinitions & string];

function createDefaultLayerIcon(mark: string): JSX.Element {
  return React.createElement("div", { className: catalogStyles.defaultLayerIcon }, mark);
}

function defineBlock<Node extends QubixNode = QubixNode, Type extends Node["type"] = Node["type"]>(
  config: DefineBlockConfig<Node, Type>,
): QubixNodeCatalogItem<Node, Type> {
  return {
    ...config,
    createQubixNode:
      config.createQubixNode ??
      (() =>
        ({
          id: generateId(),
          type: config.type,
          props: config.defaultProps,
          layout: {},
        }) as Extract<Node, { type: Type }>),
  };
}

export type CatalogOverrides<Node extends QubixNode = QubixNode> = Partial<
  Record<
    Node["type"],
    Partial<Pick<BlockEditorMetadata<Node>, "layerIcon" | "getLayerName">> & {
      props?: FieldDefinitionsMap;
    }
  >
>;

export const catalogPlaceholderComponent = (_props: Record<string, unknown>) => null;

export function withCatalogComponents<Node extends QubixNode = QubixNode>(
  catalog: readonly QubixNodeCatalogItem<Node>[],
  components: ComponentsMap<Node>,
  overrides: CatalogOverrides<Node> = {},
): QubixNodeCatalogItem<Node>[] {
  return catalog.map((item) => {
    const component = components[item.type];
    const override = overrides[item.type];
    const { props: propsOverride, ...editorOverride } = override ?? {};

    const hasEditorOverride = Object.keys(editorOverride).length > 0;
    let next: QubixNodeCatalogItem<Node> = {
      ...item,
      component: component ?? item.component,
      // Preserve getter-based editor labels unless host overrides them.
      editor: hasEditorOverride ? { ...item.editor, ...editorOverride } : item.editor,
    };

    if (propsOverride) {
      const { schema, defaultProps } = createSchemaAndDefaultsFromFields(propsOverride);
      next = {
        ...next,
        schema,
        defaultProps: defaultProps as QubixNodeCatalogItem<Node>["defaultProps"],
      };
    }

    return next;
  });
}

export function mergeQubixNodeCatalogs<const TCatalogs extends readonly (readonly unknown[])[]>(
  ...catalogs: TCatalogs
): QubixNodeCatalogItem<InferMergedCatalogBlock<TCatalogs>>[] {
  const flat = catalogs.flat() as QubixNodeCatalogItem[];
  const byType = new Map<string, QubixNodeCatalogItem>();
  for (const item of flat) {
    byType.set(item.type, item);
  }

  const added = new Set<string>();
  const merged: QubixNodeCatalogItem[] = [];
  for (let index = flat.length - 1; index >= 0; index -= 1) {
    const item = flat[index]!;
    if (added.has(item.type)) {
      continue;
    }
    added.add(item.type);
    merged.unshift(byType.get(item.type)!);
  }

  return merged as QubixNodeCatalogItem<InferMergedCatalogBlock<TCatalogs>>[];
}

export function defineQubixNodes<const TDefinitions extends BlockDefinitionsMap>(
  definitions: TDefinitions,
): QubixNodeCatalogItem<InferBlocks<TDefinitions>>[] {
  const entries = Object.entries(definitions);

  return entries.map(([type, definition]) => {
    const { schema, defaultProps } = createSchemaAndDefaultsFromFields(definition.props);
    const shortMark = (definition.name || type).slice(0, 3).trim().toUpperCase() || "BLK";

    return defineBlock({
      type: type as InferBlocks<TDefinitions>["type"],
      component: definition.component as ComponentsMap<
        InferBlocks<TDefinitions>
      >[InferBlocks<TDefinitions>["type"]],
      schema,
      validateSchema: definition.validateSchema,
      defaultProps: defaultProps as Partial<
        Extract<InferBlocks<TDefinitions>, { type: typeof type }>["props"]
      >,
      createQubixNode: definition.createQubixNode as
        | (() => Extract<InferBlocks<TDefinitions>, { type: typeof type }>)
        | undefined,
      defaultChildren: definition.defaultChildren as
        | DefaultChildrenFactory<InferBlocks<TDefinitions>>
        | undefined,
      editor: {
        name: definition.name,
        description: definition.description ?? "",
        layerIcon: definition.layerIcon ?? createDefaultLayerIcon(shortMark),
        getLayerName: definition.getLayerName as
          | ((block: InferBlocks<TDefinitions>) => string)
          | undefined,
        slot: definition.slot,
      },
    });
  }) as QubixNodeCatalogItem<InferBlocks<TDefinitions>>[];
}

export function createQubixNodeFactory<Node extends QubixNode = QubixNode>(
  catalog: QubixNodeCatalogItem<Node>[],
): CreateQubixNodeFromCatalog<Node> {
  const catalogByType = Object.fromEntries(catalog.map((item) => [item.type, item])) as Record<
    Node["type"],
    QubixNodeCatalogItem<Node>
  >;
  const creatingWithCustom = new Set<Node["type"]>();

  const createQubixNode = <Type extends Node["type"]>(
    type: Type,
    props: Partial<Extract<Node, { type: Type }>["props"]> = {},
    layout: Node["layout"] = {},
    children?: Node[],
  ): Extract<Node, { type: Type }> => {
    const item = catalogByType[type];
    const defaultProps =
      (item?.defaultProps as Partial<Extract<Node, { type: Type }>["props"]>) ?? {};
    const canUseCustomCreate = item?.createQubixNode && !creatingWithCustom.has(type);
    let customBlock: Extract<Node, { type: Type }> | undefined;
    if (canUseCustomCreate) {
      creatingWithCustom.add(type);
      try {
        customBlock = item.createQubixNode?.() as Extract<Node, { type: Type }> | undefined;
      } finally {
        creatingWithCustom.delete(type);
      }
    }
    const propsWithChildren = props as Partial<Extract<Node, { type: Type }>["props"]> & {
      children?: Node[];
    };

    const baseProps =
      (customBlock?.props as Partial<Extract<Node, { type: Type }>["props"]> | undefined) ?? {};
    let resolvedChildren = children ?? propsWithChildren.children ?? customBlock?.children;
    if (resolvedChildren === undefined && item?.defaultChildren) {
      resolvedChildren = item.defaultChildren(createQubixNode);
    } else if (resolvedChildren === undefined && item?.editor.slot) {
      resolvedChildren = [createQubixNode("box" as Node["type"])];
    }

    const block = applySlotChildLayerTitles({
      ...(customBlock ?? {}),
      id: customBlock?.id ?? generateId(),
      type,
      props: { ...defaultProps, ...baseProps, ...props },
      layout: { ...(customBlock?.layout ?? {}), ...layout },
      children: resolvedChildren,
    } as Extract<Node, { type: Type }>);
    if (block.children === undefined) {
      delete block.children;
    }

    return block;
  };

  return createQubixNode;
}

export function createQubixNodeSchemaFromCatalog<Node extends QubixNode>(
  catalog: QubixNodeCatalogItem<Node>[],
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

  blockSchema = z.discriminatedUnion(
    "type",
    blockVariants as unknown as [z.ZodMiniObject, z.ZodMiniObject, ...z.ZodMiniObject[]],
  ) as z.ZodMiniType<Node>;

  return blockSchema;
}

export function createCatalogTemplates<Node extends QubixNode = QubixNode>(
  catalog: QubixNodeCatalogItem<Node>[],
  definitions: CatalogTemplateDefinition<Node>[],
) {
  const createQubixNode = createQubixNodeFactory(catalog);

  return definitions.map((definition) => ({
    id: definition.id,
    title: definition.title,
    description: definition.description,
    kind: definition.kind ?? "section",
    blocks: definition.blocks(createQubixNode),
  }));
}
