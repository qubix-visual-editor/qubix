import { useMemo } from "react";

import { cloneEditorValue } from "../../list/listFieldUtils";
import { type CharacteristicsContext, type ObjectField } from "../../types";
import { CharacteristicField } from "../CharacteristicField";
import { createObjectFieldContext } from "../createObjectFieldContext";
import { ListSearchPicker } from "../ListSearchPicker";
import { useListSearchPickerConfig } from "../useListSearchPickerConfig";

import styles from "./styles.module.scss";

type ObjectFieldSectionProps = {
  field: ObjectField;
  ctx: CharacteristicsContext;
};

export function ObjectFieldSection({ field, ctx }: ObjectFieldSectionProps) {
  const objectCtx = useMemo(() => createObjectFieldContext(ctx, field), [ctx, field]);

  const { searchPickerConfig, searchAdapter, isSearchPickerEnabled } = useListSearchPickerConfig(
    field.searchPicker,
    "Object",
  );

  const handleSelectItem = (item: unknown) => {
    ctx.setProp(field.key, cloneEditorValue(item), {
      defaultValue: field.defaultValue,
      responsive: false,
    });
  };

  return (
    <div className={styles.stackTight}>
      {isSearchPickerEnabled && searchAdapter ? (
        <ListSearchPicker
          mode="single"
          adapter={searchAdapter}
          title={searchPickerConfig?.title}
          searchPlaceholder={searchPickerConfig?.searchPlaceholder}
          showLabel={false}
          onSelectItem={handleSelectItem}
        />
      ) : null}

      <div className={styles.stack}>
        {field.itemFields.map((itemField) => {
          if (itemField.when && !itemField.when(objectCtx)) {
            return null;
          }

          return (
            <CharacteristicField
              key={`${String(field.key)}-${itemField.key}`}
              field={itemField}
              ctx={objectCtx}
            />
          );
        })}
      </div>
    </div>
  );
}
