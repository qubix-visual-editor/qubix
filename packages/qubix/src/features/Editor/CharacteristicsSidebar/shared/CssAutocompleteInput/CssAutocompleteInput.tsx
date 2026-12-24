import { ComboBox, Input, ListBox } from "@heroui/react";
import { type ReactNode, useCallback } from "react";

import { FieldLabel } from "../FieldLabel";
import { resolvePresetValue } from "../presetUtils";
import { ResetFieldButton } from "../ResetFieldButton";
import { useAutocompleteDraftCommit, usePresetSelectedKey } from "../useAutocompleteDraftCommit";

import styles from "./styles.module.scss";

type CssAutocompleteInputProps = {
  label: string;
  labelResponsive?: boolean;
  value?: string;
  presets: readonly string[];
  presetLabels?: Readonly<Record<string, string>>;
  placeholder?: string;
  onChange: (value: string | undefined) => void;
  onReset?: () => void;
  startContent?: ReactNode;
  renderItemStartContent?: (preset: string) => ReactNode;
};

export function CssAutocompleteInput({
  label,
  labelResponsive,
  value,
  presets,
  presetLabels,
  placeholder,
  onChange,
  onReset,
  startContent,
  renderItemStartContent,
}: CssAutocompleteInputProps) {
  const normalizeValue = useCallback(
    (input: string) => resolvePresetValue(input, presets, presetLabels),
    [presetLabels, presets],
  );
  const committedValue = normalizeValue(value ?? "");
  const { draft, setDraft, commit, scheduleCommit, handleSelectionChange } =
    useAutocompleteDraftCommit({ value: committedValue, onChange, normalizeValue });
  const selectedKey = usePresetSelectedKey(draft, committedValue, presets);
  const displayValue = draft ?? committedValue;

  const handleInputChange = (input: string) => {
    setDraft(normalizeValue(input));
  };

  return (
    <div>
      <FieldLabel responsive={labelResponsive}>{label}</FieldLabel>
      <div className={styles.row}>
        {startContent}
        <ComboBox
          allowsCustomValue
          menuTrigger="focus"
          inputValue={displayValue}
          selectedKey={selectedKey}
          variant="secondary"
          fullWidth
          className={styles.comboBox}
          onInputChange={handleInputChange}
          onSelectionChange={handleSelectionChange}
          onBlur={scheduleCommit}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              commit();
            }
          }}
        >
          <ComboBox.InputGroup>
            <Input placeholder={placeholder} variant="secondary" />
            <ComboBox.Trigger />
          </ComboBox.InputGroup>
          <ComboBox.Popover>
            <ListBox>
              {presets.map((preset) => {
                const presetLabel = presetLabels?.[preset] ?? preset;

                return (
                  <ListBox.Item key={preset} id={preset} textValue={preset}>
                    <span className={styles.listItem}>
                      {renderItemStartContent?.(preset)}
                      {presetLabel}
                    </span>
                  </ListBox.Item>
                );
              })}
            </ListBox>
          </ComboBox.Popover>
        </ComboBox>
        {onReset ? (
          <ResetFieldButton isDisabled={value == null || value === ""} onPress={onReset} />
        ) : null}
      </div>
    </div>
  );
}
