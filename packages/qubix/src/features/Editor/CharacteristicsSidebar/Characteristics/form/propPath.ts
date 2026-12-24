function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function toPathSegments(path: string): string[] {
  return path.split(".").filter(Boolean);
}

export function getPropByPath(
  source: Record<string, unknown>,
  path: string,
  defaultValue: unknown,
): unknown {
  const segments = toPathSegments(path);
  if (segments.length === 0) return defaultValue;

  let current: unknown = source;
  for (const segment of segments) {
    if (!isRecord(current) || !(segment in current)) {
      return defaultValue;
    }
    current = current[segment];
  }

  return current === undefined ? defaultValue : current;
}

function setNestedValue(target: unknown, segments: string[], value: unknown): unknown {
  const [segment, ...rest] = segments;
  if (!segment) return value;

  const source = isRecord(target) ? target : {};

  if (rest.length === 0) {
    if (value === undefined) {
      const { [segment]: _removed, ...without } = source;
      return without;
    }

    return {
      ...source,
      [segment]: value,
    };
  }

  return {
    ...source,
    [segment]: setNestedValue(source[segment], rest, value),
  };
}

export function setPropByPath(
  source: Record<string, unknown>,
  path: string,
  value: unknown,
): Record<string, unknown> {
  const segments = toPathSegments(path);
  if (segments.length === 0) return source;

  const next = setNestedValue(source, segments, value);
  return isRecord(next) ? next : source;
}

export function createPropPatchByPath(
  source: Record<string, unknown>,
  path: string,
  value: unknown,
): Record<string, unknown> {
  const segments = toPathSegments(path);
  const [root] = segments;
  if (!root) return {};

  const next = setPropByPath(source, path, value);

  if (!(root in next)) {
    return { [root]: undefined };
  }

  return { [root]: next[root] };
}
