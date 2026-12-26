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
import { type QubixNode, type DeviceLayout, type DeviceStyles } from "../validation";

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

export type InferCatalogBlock<TCatalog> = TCatalog extends readonly QubixNodeCatalogItem<
  infer Node
>[]
  ? Node
  : never;

type InferMergedCatalogBlock<TCatalogs extends readonly (readonly unknown[])[]> = InferCatalogBlock<
  TCatalogs[number]
>;

type BlockDefinition<Type extends string, Fields extends FieldDefinitionsMap> = {
  type: Type;
  name: string;
  description?: string;
  layerIcon?: JSX.Element;
  props: Fields;
  component: (
    props: InferPropsFromFieldDefinitions<Fields> & {
      layout: DeviceLayout;
      styles?: DeviceStyles;
    },
  ) => ReactNode;
  getLayerName?: (block: QubixNode<Type, InferPropsFromFieldDefinitions<Fields>>) => string;
  slot?: SlotCatalogMetadata;
  validateSchema?: z.ZodMiniType;
  createQubixNode?: () => Partial<QubixNode<Type, Partial<InferPropsFromFieldDefinitions<Fields>>>>;
  defaultChildren?: DefaultChildrenFactory;
};

function createDefaultLayerIcon(mark: string): JSX.Element {
  return React.createElement("div", { className: catalogStyles.defaultLayerIcon }, mark);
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

export function defineBlock<const Type extends string, const Fields extends FieldDefinitionsMap>(
  definition: BlockDefinition<Type, Fields>,
): QubixNodeCatalogItem<QubixNode<Type, InferPropsFromFieldDefinitions<Fields>>> {
  type Node = QubixNode<Type, InferPropsFromFieldDefinitions<Fields>>;
  const { type, name, description, layerIcon, getLayerName, slot } = definition;
  const { schema, defaultProps } = createSchemaAndDefaultsFromFields(definition.props);
  const shortMark = (name || type).slice(0, 3).trim().toUpperCase() || "BLK";

  return {
    type,
    schema,
    validateSchema: definition.validateSchema,
    defaultProps: defaultProps as QubixNodeCatalogItem<Node>["defaultProps"],
    component: definition.component as ComponentsMap<Node>[Type],
    createQubixNode: () => {
      const custom = definition.createQubixNode?.();
      return {
        ...custom,
        type,
        id: custom?.id ?? generateId(),
        props: { ...defaultProps, ...custom?.props },
        layout: custom?.layout ?? {},
      };
    },
    defaultChildren: definition.defaultChildren as DefaultChildrenFactory<Node> | undefined,
    editor: {
      name,
      description: description ?? "",
      layerIcon: layerIcon ?? createDefaultLayerIcon(shortMark),
      getLayerName,
      slot,
    },
  };
}

export function defineCatalog<const Nodes extends readonly QubixNode[]>(blocks: {
  [K in keyof Nodes]: QubixNodeCatalogItem<Nodes[K]>;
}): QubixNodeCatalogItem<Nodes[number]>[] {
  const types = new Set<string>();
  for (const block of blocks) {
    if (types.has(block.type)) throw new Error("Duplicate block type: " + block.type);
    types.add(block.type);
  }
  return [...blocks] as QubixNodeCatalogItem<Nodes[number]>[];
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
