import { Button, ComboBox, Input, ListBox } from "@heroui/react";
import { t, type MessageKey } from "@qubix-editor/locale";
import clsx from "clsx";
import { Trash2 } from "lucide-react";
import { useCallback } from "react";

import { type DeviceLayout } from "@/validation";
import { BASE_GAP_VALUES } from "@/validation";

import { PADDING_FIELDS, type PaddingField } from "../../../lib/paddingValue";
import { resolvePresetValue } from "../../shared/presetUtils";
import {
  useAutocompleteDraftCommit,
  usePresetSelectedKey,
} from "../../shared/useAutocompleteDraftCommit";

import styles from "./styles.module.scss";

export const PADDING_SIZE_OPTIONS = BASE_GAP_VALUES;

type PaddingBoxModelProps = {
  layout?: DeviceLayout;
  onChange: (field: PaddingField, value: string) => void;
  onReset?: () => void;
};

const paddingSides = [
  {
    field: "paddingTop",
    labelKey: "layout.top",
    placement: "bottom",
    className: styles.sideTop,
  },
  {
    field: "paddingLeft",
    labelKey: "layout.left",
    placement: "right",
    className: styles.sideLeft,
  },
  {
    field: "paddingRight",
    labelKey: "layout.right",
    placement: "left",
    className: styles.sideRight,
  },
  {
    field: "paddingBottom",
    labelKey: "layout.bottom",
    placement: "top",
    className: styles.sideBottom,
  },
] as const satisfies readonly {
  field: PaddingField;
  labelKey: MessageKey;
  placement: "bottom" | "right" | "left" | "top";
  className: string;
}[];

type PaddingSideControlProps = {
  field: PaddingField;
  label: string;
  placement: "bottom" | "right" | "left" | "top";
  className: string;
  value: string | undefined;
  onChange: (field: PaddingField, value: string) => void;
};

function PaddingSideControl({
  field,
  label,
  placement,
  className,
  value,
  onChange,
}: PaddingSideControlProps) {
  const normalizeValue = useCallback(
    (input: string) => resolvePresetValue(input, PADDING_SIZE_OPTIONS),
    [],
  );
  const committedValue = value ? normalizeValue(value) : "";
  const { draft, setDraft, commit, scheduleCommit, handleSelectionChange } =
    useAutocompleteDraftCommit({
      value: committedValue,
      onChange: (nextValue) => onChange(field, nextValue ?? ""),
      normalizeValue,
    });
  const selectedKey = usePresetSelectedKey(draft, committedValue, PADDING_SIZE_OPTIONS);
  const displayValue = draft ?? committedValue;

  return (
    <div className={clsx(className, styles.side)}>
      <ComboBox
        allowsCustomValue
        defaultFilter={() => true}
        fullWidth={false}
        menuTrigger="focus"
        inputValue={displayValue}
        selectedKey={selectedKey}
        aria-label={label}
        className={styles.comboBox}
        onInputChange={(input) => setDraft(normalizeValue(input))}
        onSelectionChange={handleSelectionChange}
        onBlur={scheduleCommit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            commit();
          }
        }}
      >
        <ComboBox.InputGroup className={clsx(styles.inputGroup, value && styles.hasValue)}>
          <Input placeholder="—" variant="secondary" className={styles.sideInput} />
        </ComboBox.InputGroup>
        <ComboBox.Popover placement={placement}>
          <ListBox aria-label={label}>
            {PADDING_SIZE_OPTIONS.map((option) => (
              <ListBox.Item key={option} id={option} textValue={option}>
                {option}
              </ListBox.Item>
            ))}
          </ListBox>
        </ComboBox.Popover>
      </ComboBox>
    </div>
  );
}

function hasPaddingValues(layout?: DeviceLayout): boolean {
  return PADDING_FIELDS.some((field) => layout?.[field] != null);
}

export function PaddingBoxModel({ layout, onChange, onReset }: PaddingBoxModelProps) {
  const canReset = onReset != null && hasPaddingValues(layout);

  return (
    <div className={styles.grid} role="group" aria-label={t("layout.innerPadding")}>
      {onReset ? (
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          className={styles.resetButton}
          isDisabled={!canReset}
          aria-label={t("layout.clearPadding")}
          onPress={onReset}
        >
          <Trash2 className={styles.resetIcon} aria-hidden />
        </Button>
      ) : null}
      {paddingSides.map(({ field, labelKey, placement, className }) => (
        <PaddingSideControl
          key={field}
          field={field}
          label={t(labelKey)}
          placement={placement}
          className={className}
          value={layout?.[field]}
          onChange={onChange}
        />
      ))}
      <div className={styles.centerLabel} aria-hidden>
        {t("layout.block")}
      </div>
    </div>
  );
}
