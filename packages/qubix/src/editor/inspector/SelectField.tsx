import { Header, ListBox, Select } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { type ReactNode } from "react";

import { EditorSelect } from "../ui/EditorSelect";

import { HeroSelect } from "./HeroSelect";
import { IconToggle } from "./IconToggle";

import styles from "./inspector.module.css";

import type { SelectEditorFieldMetadata, SelectOptionPreview } from "../../schema/editorFields";

type SelectOptionValue = string | number;

function optionLabel(field: SelectEditorFieldMetadata, option: SelectOptionValue) {
  return field.getOptionLabel?.(option) ?? String(option);
}

function optionPreview(
  field: SelectEditorFieldMetadata,
  option: SelectOptionValue,
): SelectOptionPreview | undefined {
  return field.getOptionPreview?.(option);
}

function renderTypographyOption(
  field: SelectEditorFieldMetadata,
  option: SelectOptionValue,
): ReactNode {
  const preview = optionPreview(field, option);

  return (
    <div className={styles.typographyOption}>
      <span className={styles.typographyLabel}>{optionLabel(field, option)}</span>
      <span className={styles.typographyPreview} style={preview?.style}>
        <span className={preview?.className}>Sample text</span>
      </span>
    </div>
  );
}

export function SelectField({
  field,
  value,
  fallbackValue,
  onChange,
}: {
  field: SelectEditorFieldMetadata;
  value: unknown;
  fallbackValue?: string;
  onChange: (value: unknown) => void;
}) {
  if (field.display === "iconToggle") {
    const selected =
      value == null || value === ""
        ? field.iconVariant === "text"
          ? (fallbackValue ?? "left")
          : undefined
        : String(value);

    return (
      <IconToggle
        value={selected}
        options={field.options.map(String)}
        variant={field.iconVariant === "block" ? "block" : "text"}
        ariaLabel={field.label}
        onChange={(next) => {
          const option = field.options.find((entry) => String(entry) === next);
          onChange(option ?? next);
        }}
      />
    );
  }

  if (field.display === "typographyVariant") {
    const selectedKey = value != null ? String(value) : null;
    const selected = field.options.find((option) => String(option) === selectedKey);
    const preview = selected != null ? optionPreview(field, selected) : undefined;

    const renderItem = (option: SelectOptionValue) => (
      <ListBox.Item key={String(option)} id={String(option)} textValue={optionLabel(field, option)}>
        {renderTypographyOption(field, option)}
        <ListBox.ItemIndicator />
      </ListBox.Item>
    );

    return (
      <Select
        aria-label={field.label}
        selectedKey={selectedKey}
        variant="secondary"
        fullWidth
        onSelectionChange={(key) => {
          const option = field.options.find((entry) => String(entry) === String(key ?? ""));
          if (option === undefined) {
            return;
          }
          onChange(option);
        }}
      >
        <EditorSelect
          value={
            selected != null ? (
              <span className={styles.typographyValue}>
                <span className={styles.typographyValueLabel}>{optionLabel(field, selected)}</span>
                <span className={styles.typographyValuePreview} style={preview?.style}>
                  <span className={preview?.className}>Aa</span>
                </span>
              </span>
            ) : null
          }
        >
          <ListBox>
            {field.optionGroups?.length
              ? field.optionGroups.map((group) => (
                  <ListBox.Section key={group.title}>
                    <Header>{group.title}</Header>
                    {group.options.map((option) => renderItem(option))}
                  </ListBox.Section>
                ))
              : field.options.map((option) => renderItem(option))}
          </ListBox>
        </EditorSelect>
      </Select>
    );
  }

  const selectedIndex = field.options.findIndex((option) => option === value);
  const options = [
    { id: "__default__", label: t("embedded.default") },
    ...field.options.map((option, index) => ({
      id: String(index),
      label: optionLabel(field, option),
    })),
  ];

  return (
    <HeroSelect
      label={field.label ?? t("embedded.default")}
      placeholder={t("embedded.default")}
      value={selectedIndex < 0 ? "__default__" : String(selectedIndex)}
      options={options}
      onChange={(id) => onChange(id == null ? undefined : field.options[Number(id)])}
    />
  );
}
