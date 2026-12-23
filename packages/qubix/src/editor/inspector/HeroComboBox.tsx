import { ComboBox, Input, ListBox } from "@heroui/react";
import { useContext, type ReactNode } from "react";

import { DisplayContext } from "../provider/context";

import { usePresetInput } from "./draftCommit";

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
  const scope = useContext(DisplayContext)?.scope;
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
        <Input placeholder={placeholder} variant="secondary" />
        <ComboBox.Trigger />
      </ComboBox.InputGroup>
      <ComboBox.Popover data-qubix-popover={scope}>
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
      </ComboBox.Popover>
    </ComboBox>
  );
}
