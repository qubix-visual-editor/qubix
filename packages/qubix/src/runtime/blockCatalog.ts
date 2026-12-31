import React, { type JSX, type ReactNode } from "react";

import {
  defineBlock as defineDataBlock,
  defineCatalog as defineDataCatalog,
  mergeQubixNodeCatalogs as mergeCatalogs,
  type CatalogItem,
  type BlockDefinition as DataBlockDefinition,
  type InferCatalogBlock,
} from "../catalog/blockCatalog";
import { boxCatalogMeta } from "../integration/Box/catalog";
import { imageCatalogMeta } from "../integration/Image/catalog";
import { richTextCatalogMeta } from "../integration/RichText/catalog";
import { textCatalogMeta } from "../integration/Text/catalog";

import catalogStyles from "./catalog.module.scss";

import type { ComponentsMap } from "../integration";
import type { FieldDefinitionsMap, InferPropsFromFieldDefinitions } from "../schema/editorFields";
import type { QubixNode, DeviceLayout, DeviceStyles } from "../validation";
import type { CustomFieldRenderer, FieldPath } from "./customFields";

export {
  createQubixNodeFactory,
  createQubixNodeSchemaFromCatalog,
  createCatalogTemplates,
  withCatalogProps,
  type BlockAI,
  type CatalogTemplateDefinition,
  type InferCatalogBlock,
  type DefaultChildrenFactory,
  type CreateQubixNodeFromCatalog,
} from "../catalog/blockCatalog";

export type { CustomFieldRenderContext, CustomFieldRenderer, FieldPath } from "./customFields";

type BlockEditorMetadata<Node extends QubixNode = QubixNode> = {
  name: string;
  description: string;
  layerIcon: JSX.Element;
  getLayerName?: (block: Node) => string;
  fields?: Record<string, CustomFieldRenderer>;
};

export type QubixNodeCatalogItem<
  Node extends QubixNode = QubixNode,
  Type extends Node["type"] = Node["type"],
> = CatalogItem<Node, Type> & {
  component: ComponentsMap<Node>[Type];
  editor: BlockEditorMetadata<Node>;
};

type BlockDefinition<Type extends string, Fields extends FieldDefinitionsMap> = DataBlockDefinition<
  Type,
  Fields
> & {
  layerIcon?: JSX.Element;
  component: (
    props: InferPropsFromFieldDefinitions<Fields> & {
      rootProps: import("../integration/qubixSurface").QubixRootProps;
      layout: DeviceLayout;
      styles?: DeviceStyles;
    },
  ) => ReactNode;
  getLayerName?: (block: QubixNode<Type, InferPropsFromFieldDefinitions<Fields>>) => string;
};

function createDefaultLayerIcon(name: string): JSX.Element {
  const mark = name.slice(0, 3).trim().toUpperCase() || "BLK";

  return React.createElement("div", { className: catalogStyles.defaultLayerIcon }, mark);
}

export type CatalogOverrides<Node extends QubixNode = QubixNode> = {
  [Type in Node["type"]]?: {
    layerIcon?: JSX.Element;
    getLayerName?: (block: Extract<Node, { type: Type }>) => string;
    fields?: Partial<
      Record<FieldPath<Extract<Node, { type: Type }>["props"]>, CustomFieldRenderer>
    >;
  };
};

const builtins = new Map<string, Partial<BlockEditorMetadata>>(
  [boxCatalogMeta, textCatalogMeta, richTextCatalogMeta, imageCatalogMeta].map((meta) => [
    meta.type,
    meta,
  ]),
);

export function withCatalogComponents<Node extends QubixNode>(
  catalog: readonly CatalogItem<Node>[],
  components: ComponentsMap<NoInfer<Node>>,
  overrides: CatalogOverrides<NoInfer<Node>> = {},
): QubixNodeCatalogItem<Node>[] {
  return catalog.map((item) => {
    const existing = item.editor as Partial<BlockEditorMetadata<Node>>;
    const defaults = builtins.get(item.type);
    const override = overrides[item.type] as Partial<BlockEditorMetadata<Node>> | undefined;
    const editor = {
      get name() {
        return item.editor.name;
      },
      get description() {
        return item.editor.description;
      },
      slot: item.editor.slot,
      layerIcon:
        override?.layerIcon ??
        existing.layerIcon ??
        defaults?.layerIcon ??
        createDefaultLayerIcon(item.editor.name || item.type),
      getLayerName: override?.getLayerName ?? existing.getLayerName ?? defaults?.getLayerName,
      fields: override?.fields ? { ...existing.fields, ...override.fields } : existing.fields,
    };

    return { ...item, component: components[item.type], editor };
  });
}

export function defineBlock<const Type extends string, const Fields extends FieldDefinitionsMap>(
  definition: BlockDefinition<Type, Fields>,
): QubixNodeCatalogItem<QubixNode<Type, InferPropsFromFieldDefinitions<Fields>>> {
  type Node = QubixNode<Type, InferPropsFromFieldDefinitions<Fields>>;

  const item = defineDataBlock(definition);

  return {
    ...item,
    component: definition.component as ComponentsMap<Node>[Type],
    editor: {
      ...item.editor,
      layerIcon: definition.layerIcon ?? createDefaultLayerIcon(definition.name || definition.type),
      getLayerName: definition.getLayerName,
    },
  };
}

export function defineCatalog<const Nodes extends readonly QubixNode[]>(blocks: {
  [K in keyof Nodes]: QubixNodeCatalogItem<Nodes[K]>;
}): QubixNodeCatalogItem<Nodes[number]>[] {
  return defineDataCatalog<Nodes>(blocks) as QubixNodeCatalogItem<Nodes[number]>[];
}

export function mergeQubixNodeCatalogs<const Catalogs extends readonly (readonly unknown[])[]>(
  ...catalogs: Catalogs
) {
  return mergeCatalogs(...catalogs) as QubixNodeCatalogItem<InferCatalogBlock<Catalogs[number]>>[];
}
