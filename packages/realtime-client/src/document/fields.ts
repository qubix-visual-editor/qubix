import type * as Y from "yjs";

export type Fields = Y.Map<unknown>;

export type RecordData = Record<string, unknown>;

export const compare = (left: string, right: string) => (left < right ? -1 : left > right ? 1 : 0);

// One shared key per leaf, including newly created style groups. Arrays are atomic.
function flatten(value: RecordData, path: string[] = [], result = new Map<string, unknown>()) {
  for (const [name, item] of Object.entries(value)) {
    if (item === undefined) {
      continue;
    }

    const next = [...path, name];

    const key = JSON.stringify(next);

    if (item && typeof item === "object" && !Array.isArray(item)) {
      result.set(key, {});
      flatten(item as RecordData, next, result);
    } else {
      result.set(key, item);
    }
  }

  return result;
}

export function patch(fields: Fields, data: RecordData) {
  const desired = flatten(data);

  for (const key of fields.keys()) {
    if (key.startsWith("[") && !desired.has(key)) {
      fields.delete(key);
    }
  }

  for (const [key, value] of desired) {
    if (JSON.stringify(fields.get(key)) !== JSON.stringify(value)) {
      fields.set(key, value);
    }
  }
}

export function decode(fields: Fields) {
  const root: RecordData = Object.create(null);

  const keys = [...fields.keys()]
    .filter((key) => key.startsWith("["))
    .sort((left, right) => left.length - right.length || compare(left, right));

  for (const key of keys) {
    const path: string[] = JSON.parse(key);

    const name = path.pop()!;

    let target = root;

    for (const part of path) {
      if (!target[part] || typeof target[part] !== "object" || Array.isArray(target[part])) {
        target[part] = Object.create(null);
      }

      target = target[part] as RecordData;
    }

    const value = fields.get(key);

    target[name] =
      value && typeof value === "object" && !Array.isArray(value) ? Object.create(null) : value;
  }

  return root;
}
