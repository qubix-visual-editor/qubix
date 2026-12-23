function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function patchListItemAtIndex(
  list: unknown[],
  index: number,
  patch: Record<string, unknown>,
): unknown[] | null {
  if (index < 0 || index >= list.length) {
    return null;
  }

  const target = list[index];

  if (typeof target !== "object" || target === null) {
    return null;
  }

  const nextList = [...list];

  nextList[index] = {
    ...(target as Record<string, unknown>),
    ...patch,
  };

  return nextList;
}

export function updateNestedListField(
  blockProps: Record<string, unknown>,
  listPath: string[],
  field: string,
  indices: number[],
  nextText: string,
): Record<string, unknown> | null {
  if (listPath.length === 0 || listPath.length !== indices.length) {
    return null;
  }

  function updateListAtLevel(list: unknown[], level: number): unknown[] | null {
    const index = indices[level];

    if (index === undefined || index < 0 || index >= list.length) {
      return null;
    }

    if (level === listPath.length - 1) {
      return patchListItemAtIndex(list, index, { [field]: nextText });
    }

    const item = list[index];

    if (!isRecord(item)) {
      return null;
    }

    const nestedListKey = listPath[level + 1];

    if (!nestedListKey) {
      return null;
    }

    const nestedList = item[nestedListKey];

    if (!Array.isArray(nestedList)) {
      return null;
    }

    const nextNestedList = updateListAtLevel(nestedList, level + 1);

    if (!nextNestedList) {
      return null;
    }

    return patchListItemAtIndex(list, index, { [nestedListKey]: nextNestedList });
  }

  const rootListKey = listPath[0];

  if (!rootListKey) {
    return null;
  }

  const rootList = blockProps[rootListKey];

  if (!Array.isArray(rootList)) {
    return null;
  }

  const nextRootList = updateListAtLevel(rootList, 0);

  if (!nextRootList) {
    return null;
  }

  return { [rootListKey]: nextRootList };
}
