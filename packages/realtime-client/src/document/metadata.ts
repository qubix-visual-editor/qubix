import type { Api } from "../types";

export type Metadata = ReturnType<NonNullable<Api["getMetadata"]>>;

type Entry = Metadata["catalog"][string];
type Field = Entry["props"][string];

export type WireMetadata = Omit<Metadata, "catalog"> & {
  catalog: Record<string, Omit<Entry, "props"> & { props: Record<string, Field | number> }>;
  fields: Field[];
};

// Intern repeated field definitions only. Unique fields stay readable in __meta.catalog.
function mapProps<A, B>(values: Record<string, A>, fn: (value: A) => B) {
  return Object.fromEntries(Object.entries(values).map(([key, v]) => [key, fn(v)]));
}

export function packMetadata(meta: Metadata): WireMetadata {
  const counts = new Map<string, number>();

  const indices = new Map<string, number>();

  const fields: Field[] = [];

  for (const entry of Object.values(meta.catalog)) {
    for (const field of Object.values(entry.props)) {
      const key = JSON.stringify(field);

      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  const catalog = mapProps(meta.catalog, (entry) => ({
    ...entry,
    props: mapProps(entry.props, (field) => {
      const key = JSON.stringify(field);

      if (counts.get(key) === 1) {
        return field;
      }

      if (!indices.has(key)) {
        indices.set(key, fields.push(field) - 1);
      }

      return indices.get(key)!;
    }),
  }));

  return { ...meta, catalog, fields };
}

export function unpackMetadata(meta: WireMetadata): Metadata {
  if (meta.version !== 1 || !meta.catalog || !Array.isArray(meta.templates)) {
    throw new Error("Missing or incompatible catalog. Reopen the room in an updated editor.");
  }

  const catalog = mapProps(meta.catalog, (entry) => ({
    ...entry,
    props: mapProps(entry.props, (field) => {
      if (typeof field !== "number") {
        return field;
      }

      const definition = meta.fields?.[field];

      if (!definition) {
        throw new Error("Unknown catalog field reference");
      }

      return definition;
    }),
  }));

  return {
    version: meta.version,
    catalog,
    templates: meta.templates,
    ...(meta.devices && { devices: meta.devices }),
  };
}
