import { getEditorFieldMetadata } from "../schema/createSchemaFromFields";
import { generateId } from "../shared/ids";

import { createQubixNodeFactory, type DocumentCatalogItem } from "./documentCatalog";
import { describe, restoreFields, type Field } from "./portableFields";

import type { BlockAI, CatalogItem } from "./blockCatalog";
import type { CatalogTemplate } from "../runtime/publicCatalogTypes";
import type { QubixNode } from "../validation";

type Entry = {
  name: string;
  description?: string;
  ai?: Omit<BlockAI, "fields">;
  props: Record<string, Field>;
  partial?: boolean;
  slot?: NonNullable<DocumentCatalogItem["editor"]>["slot"];
  layout?: QubixNode["layout"];
  children?: QubixNode[];
};

export const deviceTupleContract = {
  slots: ["desktop", "mobile"],
  values: {
    cleared: "[]",
    shared: "[value]",
    split: "[desktopValue, mobileValue]",
  },
  appliesTo: ["layout", "styles", "responsive props"],
} as const;

export type DeviceTupleContract = typeof deviceTupleContract;

export type PortableCatalog = {
  version: 1;
  catalog: Record<string, Entry>;
  templates: CatalogTemplate[];
  devices?: DeviceTupleContract;
};

function serializeEntry(item: CatalogItem, sample: QubixNode): Entry {
  let partial = !!item.validateSchema || !!item.schema._zod.def.checks?.length;

  const props: Entry["props"] = Object.create(null);

  function markPartial() {
    partial = true;
  }

  for (const [key, schema] of Object.entries(item.schema.shape)) {
    const field = describe(schema, markPartial);
    const metadata = getEditorFieldMetadata(schema);
    const description = item.ai?.fields?.[key];

    if (Object.hasOwn(sample.props, key)) {
      field.default = (sample.props as Record<string, unknown>)[key];
    }

    if (metadata) {
      field.label = metadata.label;
      field.control = metadata.type;

      if (metadata.type === "url") {
        field.accept = metadata.accept;
      }
    }

    if (description) {
      field.description = description;
    }

    if (item.fields?.[key]?.responsive) {
      field.responsive = true;
    }

    props[key] = field;
  }

  const { description, usage, capabilities, guidelines } = item.ai ?? {};

  return {
    name: item.editor.name,
    ai:
      description || usage || capabilities || guidelines
        ? { description, usage, capabilities, guidelines }
        : undefined,
    description: item.editor.description || undefined,
    props,
    slot: item.editor.slot,
    children: sample.children,
    layout: Object.keys(sample.layout).length ? sample.layout : undefined,
    partial: partial || undefined,
  };
}

export function serializeCatalog(
  items: CatalogItem[],
  templates: CatalogTemplate[] = [],
): PortableCatalog {
  const create = createQubixNodeFactory(items);
  const catalog = Object.fromEntries(
    items.map((item) => [item.type, serializeEntry(item, create(item.type))]),
  );

  // Keep the room payload JSON-only, omitting undefined fields and callbacks.
  return JSON.parse(
    JSON.stringify({
      version: 1,
      catalog,
      templates: templates.filter((t) => t.kind !== "page"),
      devices: deviceTupleContract,
    }),
  );
}

function fresh(node: QubixNode): QubixNode {
  return {
    ...node,
    id: generateId(),
    ...(node.children && { children: node.children.map(fresh) }),
  };
}

export function deserializeCatalog(meta: PortableCatalog): DocumentCatalogItem[] {
  if (meta?.version !== 1 || !meta.catalog) {
    throw new Error("Missing or incompatible Qubix catalog");
  }

  return Object.entries(meta.catalog).map(([type, entry]) => {
    const { children } = entry;
    const schema = restoreFields(entry.props);
    const defaultProps = Object.fromEntries(
      Object.entries(entry.props)
        .filter(([, v]) => v.default !== undefined)
        .map(([k, v]) => [k, v.default]),
    );

    return {
      type,
      schema,
      defaultProps,
      editor: { name: entry.name, slot: entry.slot },
      createQubixNode: () => ({
        type,
        id: generateId(),
        props: structuredClone(defaultProps),
        layout: structuredClone(entry.layout ?? {}),
      }),
      defaultChildren: children ? () => structuredClone(children).map(fresh) : undefined,
    };
  });
}
