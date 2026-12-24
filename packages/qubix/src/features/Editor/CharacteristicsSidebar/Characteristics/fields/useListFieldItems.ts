import { useCallback } from "react";

import { cloneEditorValue, createDefaultListItem, reorderListItems } from "../list/listFieldUtils";
import { type CharacteristicsContext, type AnyListField } from "../types";

type UseListFieldItemsParams = {
  field: AnyListField;
  ctx: CharacteristicsContext;
};

type UpdateItems = (updater: (currentItems: unknown[]) => unknown[]) => void;

export function useListFieldItems({ field, ctx }: UseListFieldItemsParams) {
  const listValue = ctx.getProp(field.key, field.defaultValue, { responsive: false });
  const items = Array.isArray(listValue) ? listValue : [];

  const updateItems: UpdateItems = useCallback(
    (updater) => {
      const currentListValue = ctx.getProp(field.key, field.defaultValue, { responsive: false });
      const currentItems = Array.isArray(currentListValue) ? [...currentListValue] : [];
      const nextItems = updater(currentItems);

      ctx.setProp(field.key, nextItems, {
        defaultValue: field.defaultValue,
        responsive: false,
      });
    },
    [ctx, field],
  );

  const handleAddItem = useCallback(() => {
    updateItems((currentItems) => [
      ...currentItems,
      createDefaultListItem(
        field.itemFields,
        field.createDefaultItem?.() as Record<string, unknown> | undefined,
      ),
    ]);
  }, [field, updateItems]);

  const handleAppendItem = useCallback(
    (item: unknown) => {
      updateItems((currentItems) => [...currentItems, cloneEditorValue(item)]);
    },
    [updateItems],
  );

  const handleReplaceItem = useCallback(
    (index: number, item: unknown) => {
      updateItems((currentItems) => {
        if (index < 0 || index >= currentItems.length) {
          return currentItems;
        }

        const nextItems = [...currentItems];
        nextItems[index] = cloneEditorValue(item);
        return nextItems;
      });
    },
    [updateItems],
  );

  const handleDuplicateItem = useCallback(
    (index: number) => {
      updateItems((currentItems) => {
        const sourceItem = currentItems[index];
        const nextItems = [...currentItems];
        nextItems.splice(index + 1, 0, cloneEditorValue(sourceItem));
        return nextItems;
      });
    },
    [updateItems],
  );

  const handleDeleteItem = useCallback(
    (index: number) => {
      updateItems((currentItems) => currentItems.filter((_, itemIndex) => itemIndex !== index));
    },
    [updateItems],
  );

  const handleMoveItem = useCallback(
    (fromIndex: number, toIndex: number) => {
      updateItems((currentItems) => reorderListItems(currentItems, fromIndex, toIndex));
    },
    [updateItems],
  );

  const handleUpdateItems = useCallback(
    (updater: (currentItems: unknown[]) => unknown[]) => {
      updateItems(updater);
    },
    [updateItems],
  );

  return {
    items,
    handleAddItem,
    handleAppendItem,
    handleReplaceItem,
    handleDuplicateItem,
    handleDeleteItem,
    handleMoveItem,
    handleUpdateItems,
  };
}
