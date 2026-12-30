import { deviceTupleContract, type PortableCatalog } from "../../qubix/src/catalog/portable";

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

export function deviceContract(meta: PortableCatalog) {
  return meta.devices ?? deviceTupleContract;
}

export function listComponents(meta: PortableCatalog) {
  return Object.entries(meta.catalog).map(([type, entry]) => ({
    type,
    name: entry.name,
    description: entry.ai?.description || entry.description,
    usage: entry.ai?.usage,
    capabilities: entry.ai?.capabilities,
    supports: supports(type, entry),
    partial: entry.partial,
  }));
}

export function getComponent(meta: PortableCatalog, type: string) {
  if (!Object.hasOwn(meta.catalog, type)) {
    throw new Error("Unknown component");
  }

  const entry = meta.catalog[type];

  return { ...entry, type, supports: supports(type, entry), devices: deviceContract(meta) };
}
