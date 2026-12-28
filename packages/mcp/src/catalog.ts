import type { PortableCatalog } from "../../qubix/src/catalog/portable";

type Entry = PortableCatalog["catalog"][string];

// Room descriptions are authored hints. Derive editing features from actual schema data.
function supports(type: string, entry: Entry) {
  const fields = Object.values(entry.props);

  return {
    children: Array.isArray(entry.children) || !!entry.slot,
    responsiveProps: fields.some((field) => field.responsive),
    typeText: type === "richText" && Object.hasOwn(entry.props, "content"),
  };
}

export function listComponents({ catalog }: PortableCatalog) {
  return Object.entries(catalog).map(([type, entry]) => ({
    type,
    name: entry.name,
    description: entry.ai?.description || entry.description,
    usage: entry.ai?.usage,
    capabilities: entry.ai?.capabilities,
    supports: supports(type, entry),
    partial: entry.partial,
  }));
}

export function getComponent({ catalog }: PortableCatalog, type: string) {
  if (!Object.hasOwn(catalog, type)) {
    throw new Error("Unknown component");
  }

  const entry = catalog[type];
  return { ...entry, type, supports: supports(type, entry) };
}
