import { ListBox, Select } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { useUnit } from "effector-react";
import { useCallback, type Key } from "react";

import { isModalWidth, MODAL_WIDTH_VALUES } from "@/validation";

import { $activeModalId, $pageConfig, getModalWidth, modalWidthChanged } from "../../models";

import { FieldLabel } from "./formPrimitives";

export function ModalSettings() {
  const [pageConfig, activeModalId, changeModalWidth] = useUnit([
    $pageConfig,
    $activeModalId,
    modalWidthChanged,
  ]);

  const width = activeModalId ? getModalWidth(pageConfig, activeModalId) : undefined;

  const handleWidthChange = useCallback(
    (key: Key | null) => {
      if (!activeModalId || key == null) {
        return;
      }

      const nextWidth = Number(key);
      if (!isModalWidth(nextWidth)) {
        return;
      }

      changeModalWidth({ modalId: activeModalId, width: nextWidth });
    },
    [activeModalId, changeModalWidth],
  );

  if (!activeModalId || width == null) {
    return null;
  }

  const widthLabel = t("properties.modalWidth");

  return (
    <div aria-label={t("properties.modalSettingsAria")}>
      <FieldLabel>{widthLabel}</FieldLabel>
      <Select
        aria-label={widthLabel}
        selectedKey={String(width)}
        variant="secondary"
        fullWidth
        onSelectionChange={handleWidthChange}
      >
        <Select.Trigger>
          <Select.Value>{t("properties.modalWidthPx", { width })}</Select.Value>
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {MODAL_WIDTH_VALUES.map((option) => (
              <ListBox.Item
                key={String(option)}
                id={String(option)}
                textValue={t("properties.modalWidthPx", { width: option })}
              >
                {t("properties.modalWidthPx", { width: option })}
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
    </div>
  );
}
