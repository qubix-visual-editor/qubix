import { ListBox, Select } from "@heroui/react";

import { EditorSelect } from "../ui/EditorSelect";

export function HeroSelect({
  label,
  value,
  options,
  placeholder,
  disabled,
  onChange,
}: {
  label: string;
  value?: string;
  options: { id: string; label: string }[];
  placeholder?: string;
  disabled?: boolean;
  onChange: (id: string | undefined) => void;
}) {
  return (
    <Select
      aria-label={label}
      placeholder={placeholder}
      selectedKey={value ?? null}
      variant="secondary"
      fullWidth
      isDisabled={disabled}
      onSelectionChange={(key) => {
        const next = key == null ? undefined : String(key);

        onChange(!next || next === "__default__" ? undefined : next);
      }}
    >
      <EditorSelect>
        <ListBox>
          {options.map((option) => (
            <ListBox.Item key={option.id} id={option.id} textValue={option.label}>
              {option.label}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </EditorSelect>
    </Select>
  );
}
