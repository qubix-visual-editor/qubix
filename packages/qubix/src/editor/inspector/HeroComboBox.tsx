import { ComboBox, ListBox } from "@heroui/react";

import { usePresetInput } from "./draftCommit";
import { PresetInput, PresetPopover } from "./PresetPopover";

import type { ReactNode } from "react";

export function HeroComboBox({
  label,
  value,
  presets,
  placeholder,
  disabled,
  className,
  renderItemStart,
  onChange,
}: {
  label: string;
  value?: string;
  presets: readonly string[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  renderItemStart?: (preset: string) => ReactNode;
  onChange: (value: string | undefined) => void;
}) {
  const input = usePresetInput(value, presets, onChange);

  return (
    <ComboBox
      allowsCustomValue
      defaultFilter={() => true}
      menuTrigger="focus"
      {...input}
      variant="secondary"
      fullWidth
      aria-label={label}
      className={className}
      isDisabled={disabled}
    >
      <ComboBox.InputGroup>
        <PresetInput placeholder={placeholder} />
        <ComboBox.Trigger />
      </ComboBox.InputGroup>
      <PresetPopover controlRef={input.ref}>
        <ListBox>
          {presets.map((preset) => (
            <ListBox.Item key={preset} id={preset} textValue={preset}>
              {renderItemStart ? (
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {renderItemStart(preset)}
                  {preset}
                </span>
              ) : (
                preset
              )}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </PresetPopover>
    </ComboBox>
  );
}
