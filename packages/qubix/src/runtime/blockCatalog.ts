import React, { type JSX, type ReactNode } from "react";
import * as z from "zod/mini";

import {
  createQubixNodeFactory,
  type DocumentCatalogItem,
  type CreateQubixNodeFromCatalog,
  type DefaultChildrenFactory,
} from "../catalog/documentCatalog";
import { type ComponentsMap } from "../integration";
import {
  createSchemaAndDefaultsFromFields,
  type FieldDefinitionsMap,
  type InferPropsFromFieldDefinitions,
} from "../schema/editorFields";
import { generateId } from "../shared/ids";
import { type QubixNode } from "../validation";

import catalogStyles from "./catalog.module.scss";

import type { SlotCatalogMetadata } from "../lib/slotChildTitles";

export {
  createQubixNodeFactory,
  createQubixNodeSchemaFromCatalog,
  type DefaultChildrenFactory,
  type CreateQubixNodeFromCatalog,
} from "../catalog/documentCatalog";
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
> = DocumentCatalogItem<Node, Type> & {
  component: ComponentsMap<Node>[Type];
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
  const added = new Set<string>();
  const merged: QubixNodeCatalogItem[] = [];

  for (let index = flat.length - 1; index >= 0; index -= 1) {
    const item = flat[index]!;

    if (added.has(item.type)) {
      continue;
    }

    added.add(item.type);
    merged.push(item);
  }

  return merged.reverse() as QubixNodeCatalogItem<InferMergedCatalogBlock<TCatalogs>>[];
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
