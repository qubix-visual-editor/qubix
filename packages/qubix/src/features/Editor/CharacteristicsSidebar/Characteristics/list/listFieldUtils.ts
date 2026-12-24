import { type Key } from "react";

import { type ListItemCharacteristicsFieldConfig } from "../types";

const LIST_ITEM_KEY_SEPARATOR = "::";

export function getListItemKey(listKey: string, index: number): string {
  return `${listKey}${LIST_ITEM_KEY_SEPARATOR}${index}`;
}

export function getListItemIndexFromKey(key: Key): number | null {
  const value = String(key);
  const parts = value.split(LIST_ITEM_KEY_SEPARATOR);
  const maybeIndex = parts.at(-1);

  if (!maybeIndex) return null;

  const index = Number(maybeIndex);
  return Number.isInteger(index) ? index : null;
}

export function reorderListItems<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length
  ) {
    return items;
  }

  const nextItems = [...items];
  const [movedItem] = nextItems.splice(fromIndex, 1);
  nextItems.splice(toIndex, 0, movedItem);
  return nextItems;
}

export function cloneEditorValue<T>(value: T): T {
  if (typeof globalThis.structuredClone === "function") {
    return globalThis.structuredClone(value);
  }

  if (Array.isArray(value)) {
    return value.map((item) => cloneEditorValue(item)) as T;
  }

  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).reduce(
      (acc, [key, nestedValue]) => {
        acc[key] = cloneEditorValue(nestedValue);
        return acc;
      },
      {} as Record<string, unknown>,
    ) as T;
  }

  return value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function createDefaultListItem(
  itemFields: ListItemCharacteristicsFieldConfig[],
  itemDefaultTemplate?: Record<string, unknown>,
): Record<string, unknown> {
  const initialItem = isRecord(itemDefaultTemplate) ? cloneEditorValue(itemDefaultTemplate) : {};

  return itemFields.reduce<Record<string, unknown>>((acc, itemField) => {
    if (itemField.type === "list") {
      if (acc[itemField.key] === undefined) {
        acc[itemField.key] =
          itemField.defaultValue !== undefined ? cloneEditorValue(itemField.defaultValue) : [];
      }
      return acc;
    }

    if (itemField.defaultValue !== undefined) {
      if (acc[itemField.key] === undefined) {
        acc[itemField.key] = cloneEditorValue(itemField.defaultValue);
      }
    }
    return acc;
  }, initialItem);
}

export function patchListItemAtIndex(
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
