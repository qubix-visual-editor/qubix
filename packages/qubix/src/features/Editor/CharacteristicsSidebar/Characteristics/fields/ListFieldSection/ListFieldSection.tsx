import { Button } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { Plus } from "lucide-react";
import { memo, useCallback } from "react";

import { areListFieldSectionPropsEqual } from "../../form/characteristicsRenderEquality";
import { useListDrill } from "../../list/ListDrillContext";
import { cloneEditorValue } from "../../list/listFieldUtils";
import { type CharacteristicsContext, type AnyListField } from "../../types";
import { ListSearchPicker } from "../ListSearchPicker";
import { applyRefreshedListItems } from "../listSearchUtils";
import { useListFieldItems } from "../useListFieldItems";
import { useListSearchActions } from "../useListSearchActions";
import { useListSearchPickerConfig } from "../useListSearchPickerConfig";

import { ListDrillFlyout } from "./ListDrillFlyout";
import { ListItemRow } from "./ListItemRow";

import listStyles from "./styles.module.scss";

type ListFieldSectionProps = {
  field: AnyListField;
  ctx: CharacteristicsContext;
};

export const ListFieldSection = memo(function ListFieldSection({
  field,
  ctx,
}: ListFieldSectionProps) {
  const { stack, push, openRoot, handleItemDeleted, handleItemMoved } = useListDrill();
  const {
    items,
    handleAddItem,
    handleAppendItem,
    handleReplaceItem,
    handleDeleteItem,
    handleDuplicateItem,
    handleMoveItem,
    handleUpdateItems,
  } = useListFieldItems({ field, ctx });

  const { searchPickerConfig, searchAdapter, isSearchPickerEnabled } = useListSearchPickerConfig(
    field.searchPicker,
    "List",
  );

  const { replaceIndex, openSearchForReplace, closeSearch, handleSelectItem } =
    useListSearchActions({
      searchPickerConfig,
      adapter: searchAdapter,
      existingItems: items,
      handleAppendItem,
      handleReplaceItem,
    });

  const handleRefreshItems = useCallback(
    (refreshedItems: unknown[]) => {
      if (!searchAdapter) return;

      handleUpdateItems((currentItems) =>
        applyRefreshedListItems(
          searchAdapter,
          currentItems,
          refreshedItems.map((item) => cloneEditorValue(item)),
        ),
      );
    },
    [handleUpdateItems, searchAdapter],
  );

  const isDrilledRoot = stack[0] !== undefined && String(stack[0].field.key) === String(field.key);
  const listDepthInStack = stack.findIndex(
    (frame) => String(frame.field.key) === String(field.key),
  );
  const listDepth = listDepthInStack >= 0 ? listDepthInStack : stack.length;

  const openItem = (index: number) => {
    if (isDrilledRoot) {
      openRoot({ field, index });
      return;
    }
    push({ field, index });
  };

  const deleteItem = (index: number) => {
    handleItemDeleted(field, index, listDepth);
    handleDeleteItem(index);
  };

  const moveItem = (fromIndex: number, toIndex: number) => {
    handleItemMoved(field, fromIndex, toIndex, listDepth);
    handleMoveItem(fromIndex, toIndex);
  };

  return (
    <div className={listStyles.sectionRoot}>
      {isDrilledRoot ? <ListDrillFlyout rootCtx={ctx} title={field.label} /> : null}
      <div className={listStyles.sectionHeader}>
        <Button
          size="sm"
          variant="secondary"
          className={listStyles.addItemButton}
          aria-label={t("lists.addItemAria", { label: field.label })}
          onPress={handleAddItem}
        >
          <Plus className={listStyles.addIcon} />
          {field.label}
        </Button>
      </div>
      {isSearchPickerEnabled && searchAdapter ? (
        <ListSearchPicker
          mode="list"
          adapter={searchAdapter}
          title={searchPickerConfig?.title}
          searchPlaceholder={searchPickerConfig?.searchPlaceholder}
          replaceIndex={replaceIndex}
          replaceTitle={
            replaceIndex !== null
              ? field.getOptionLabel?.(items[replaceIndex], replaceIndex)
              : undefined
          }
          onClose={closeSearch}
          onSelectItem={handleSelectItem}
          refreshItems={items}
          onRefreshItems={handleRefreshItems}
        />
      ) : null}
      {items.length > 0 ? (
        <div className={listStyles.itemList}>
          {items.map((item, index) => {
            const title =
              field.getOptionLabel?.(item, index) ?? t("lists.itemFallback", { n: index + 1 });
            const subtitle = field.getOptionSubtitle?.(item, index);
            const badge = field.getOptionBadge?.(item, index);
            const imageSrc = field.getOptionImage?.(item, index);
            const isActive = isDrilledRoot && stack[0]?.index === index;

            return (
              <ListItemRow
                key={`${String(field.key)}-${index}`}
                title={title}
                subtitle={subtitle}
                badge={badge}
                imageSrc={imageSrc}
                index={index}
                itemsLength={items.length}
                isActive={isActive}
                replaceActionLabel={searchPickerConfig?.replaceActionLabel}
                onOpen={() => openItem(index)}
                onReplace={isSearchPickerEnabled ? () => openSearchForReplace(index) : undefined}
                onDuplicate={() => handleDuplicateItem(index)}
                onDelete={() => deleteItem(index)}
                onMoveUp={() => moveItem(index, index - 1)}
                onMoveDown={() => moveItem(index, index + 1)}
              />
            );
          })}
        </div>
      ) : null}
    </div>
  );
}, areListFieldSectionPropsEqual);
