import {
  createSchemaAndDefaultsFromFields,
  type FieldDefinitionsMap,
  type InferPropsFromFieldDefinitions,
} from "../schema/editorFields";
import { generateId } from "../shared/ids";

import {
  createQubixNodeFactory,
  type DocumentCatalogItem,
  type CreateQubixNodeFromCatalog,
  type DefaultChildrenFactory,
} from "./documentCatalog";

import type { SlotCatalogMetadata } from "../lib/slotChildTitles";
import type { QubixNode } from "../validation";
import type * as z from "zod/mini";

export {
  createQubixNodeFactory,
  createQubixNodeSchemaFromCatalog,
  type DefaultChildrenFactory,
  type CreateQubixNodeFromCatalog,
} from "./documentCatalog";

export type CatalogTemplateDefinition<Node extends QubixNode = QubixNode> = {
  id: string;
  title: string;
  description?: string;
  kind?: "section" | "page";
  blocks: (createQubixNode: CreateQubixNodeFromCatalog<Node>) => Node[];
};

/** Optional public guidance for agents. The schema remains authoritative. */
export type BlockAI<Field extends string = string> = {
  description?: string;
  usage?: string;
  capabilities?: readonly string[];
  guidelines?: readonly string[];
  fields?: Partial<Record<Field, string>>;
};

export type CatalogItem<
  Node extends QubixNode = QubixNode,
  Type extends Node["type"] = Node["type"],
> = DocumentCatalogItem<Node, Type> & {
  editor: { name: string; description: string; slot?: SlotCatalogMetadata };
  ai?: BlockAI;
  fields?: FieldDefinitionsMap;
  createOverrides?: () => Partial<QubixNode>;
};

export type InferCatalogBlock<TCatalog> = TCatalog extends readonly DocumentCatalogItem<
  infer Node
>[]
  ? Node
  : never;

type InferMergedCatalogBlock<TCatalogs extends readonly (readonly unknown[])[]> = InferCatalogBlock<
  TCatalogs[number]
>;

export type BlockDefinition<Type extends string, Fields extends FieldDefinitionsMap> = {
  type: Type;
  name: string;
  description?: string;
  ai?: BlockAI<Extract<keyof NoInfer<Fields>, string>>;
  props: Fields;
  slot?: SlotCatalogMetadata;
  validateSchema?: z.ZodMiniType;
  createQubixNode?: () => Partial<QubixNode<Type, Partial<InferPropsFromFieldDefinitions<Fields>>>>;
  defaultChildren?: DefaultChildrenFactory;
};

function compileFields(
  type: string,
  fields: FieldDefinitionsMap,
  createOverrides?: () => Partial<QubixNode>,
) {
  const { schema, defaultProps } = createSchemaAndDefaultsFromFields(fields);

  return {
    fields,
    schema,
    defaultProps,
    createOverrides,
    createQubixNode: () => {
      const custom = createOverrides?.();

      return {
        ...custom,
        type,
        id: custom?.id ?? generateId(),
        props: { ...defaultProps, ...custom?.props },
        layout: custom?.layout ?? {},
      };
    },
  };
}

export function defineBlock<const Type extends string, const Fields extends FieldDefinitionsMap>(
  definition: BlockDefinition<Type, Fields>,
): CatalogItem<QubixNode<Type, InferPropsFromFieldDefinitions<Fields>>> {
  const { type, name, description = "", slot, validateSchema, defaultChildren } = definition;

  return {
    type,
    ai: definition.ai,
    ...compileFields(type, definition.props, definition.createQubixNode),
    validateSchema,
    defaultChildren,
    editor: { name, description, slot },
  } as CatalogItem<QubixNode<Type, InferPropsFromFieldDefinitions<Fields>>>;
}

type ExtendedNode<Node extends QubixNode, Changes> =
  Node extends QubixNode<infer Type, infer Props>
    ? Type extends keyof Changes
      ? Changes[Type] extends FieldDefinitionsMap
        ? QubixNode<
            Type,
            Omit<Props, keyof Changes[Type]> & InferPropsFromFieldDefinitions<Changes[Type]>
          >
        : Node
      : Node
    : never;

export function withCatalogProps<
  Node extends QubixNode,
  const Changes extends Partial<Record<Node["type"], FieldDefinitionsMap>>,
>(
  catalog: readonly CatalogItem<Node>[],
  changes: Changes & Record<Exclude<keyof Changes, Node["type"]>, never>,
  options?: { validateSchema: Partial<Record<Node["type"], z.ZodMiniType | null>> },
): CatalogItem<ExtendedNode<Node, Changes>>[] {
  const patches: Partial<Record<Node["type"], FieldDefinitionsMap>> = changes;

  return catalog.map((item) => {
    const { type } = item;

    if (!Object.hasOwn(changes, type)) return item;

    if (!item.fields) {
      throw new Error(
        `Missing field definitions for ${type}. Use defineBlock before withCatalogProps.`,
      );
    }

    const validators = options?.validateSchema;
    const validateSchema =
      validators && Object.hasOwn(validators, type) ? validators[type] : undefined;

    if (item.validateSchema && validateSchema === undefined) {
      throw new Error(
        `withCatalogProps: provide validateSchema for ${type} or pass null to use the generated schema.`,
      );
    }

    const fields = { ...item.fields, ...patches[type] };

    return {
      ...item,
      ...compileFields(type, fields, item.createOverrides),
      validateSchema: validateSchema ?? undefined,
    };
  }) as CatalogItem<ExtendedNode<Node, Changes>>[];
}

export function mergeQubixNodeCatalogs<const TCatalogs extends readonly (readonly unknown[])[]>(
  ...catalogs: TCatalogs
): CatalogItem<InferMergedCatalogBlock<TCatalogs>>[] {
  const flat = catalogs.flat() as CatalogItem[];
  const added = new Set<string>();
  const merged: CatalogItem[] = [];

  for (let index = flat.length - 1; index >= 0; index -= 1) {
    const item = flat[index]!;

    if (added.has(item.type)) {
      continue;
    }

    added.add(item.type);
    merged.push(item);
  }

  return merged.reverse() as CatalogItem<InferMergedCatalogBlock<TCatalogs>>[];
}

export function defineCatalog<const Nodes extends readonly QubixNode[]>(blocks: {
  [K in keyof Nodes]: CatalogItem<Nodes[K]>;
}): CatalogItem<Nodes[number]>[] {
  const types = new Set<string>();

  for (const block of blocks) {
    if (types.has(block.type)) throw new Error("Duplicate block type: " + block.type);

    types.add(block.type);
  }

  return [...blocks] as CatalogItem<Nodes[number]>[];
}

export function createCatalogTemplates<Node extends QubixNode = QubixNode>(
  catalog: DocumentCatalogItem<Node>[],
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
