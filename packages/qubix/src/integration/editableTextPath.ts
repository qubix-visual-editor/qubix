export type ParsedEditableTextProp =
  | { kind: "plain"; prop: string }
  | { kind: "listField"; listPath: string[]; field: string; indices: number[] };

export function buildListEditableTextPath(
  listPath: string | string[],
  field: string,
  indices: number | number[],
): string {
  const lists = Array.isArray(listPath) ? listPath : [listPath];
  const indexList = Array.isArray(indices) ? indices : [indices];
  const indexSuffix = indexList.map((index) => `[idx-${index}]`).join(".");

  return `${lists.join(".")}.${field}.${indexSuffix}`;
}

export function parseEditableTextPath(prop: string): ParsedEditableTextProp {
  const parts = prop.split(".");
  const indices: number[] = [];
  const propParts: string[] = [];

  for (const part of parts) {
    const indexMatch = /^\[idx-(\d+)\]$/.exec(part);

    if (indexMatch?.[1] !== undefined) {
      indices.push(Number.parseInt(indexMatch[1], 10));

      continue;
    }

    propParts.push(part);
  }

  if (indices.length === 0 || propParts.length < 2) {
    return { kind: "plain", prop };
  }

  const field = propParts.at(-1);
  const listPath = propParts.slice(0, -1);

  if (!field || listPath.length !== indices.length) {
    return { kind: "plain", prop };
  }

  return {
    kind: "listField",
    listPath,
    field,
    indices,
  };
}
