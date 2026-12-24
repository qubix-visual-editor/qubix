import { Header, ListBox, Select } from "@heroui/react";
import clsx from "clsx";
import { type ReactNode } from "react";

import { getLayoutForMode, resolveTypographyTextAlign } from "@/integration";
import { type SelectOptionPreview } from "@/schema/editorFields";
import { type Layout, type TextAlign } from "@/validation";

import { AlignmentToggleGroup, BLOCK_ALIGN_ICONS, TEXT_ALIGN_ICONS } from "../../../shared";
import { getSelectOptionByKey } from "../../helpers/selectOptions";
import { type CharacteristicsContext, type LeafFieldConfig } from "../../types";
import { CharacteristicFieldLabel } from "../CharacteristicFieldLabel";
import { getSetPropOptions } from "../fieldPropHelpers";

import styles from "./styles.module.scss";

type SelectFieldSectionProps = {
  field: Extract<LeafFieldConfig, { type: "select" }>;
  ctx: CharacteristicsContext;
  currentValue: unknown;
};

type SelectOptionValue = string | number;

function getOptionLabel(
  field: SelectFieldSectionProps["field"],
  option: SelectOptionValue,
): string {
  const getLabel = field.getOptionLabel as ((value: SelectOptionValue) => string) | undefined;
  return getLabel?.(option) ?? String(option);
}

function renderSelectOptionContent(
  field: SelectFieldSectionProps["field"],
  option: SelectOptionValue,
): ReactNode {
  if (field.renderOption) {
    return (field.renderOption as (value: SelectOptionValue) => ReactNode)(option);
  }

  const label = getOptionLabel(field, option);

  if (field.display === "typographyVariant") {
    const getOptionPreview = field.getOptionPreview as
      | ((value: SelectOptionValue) => SelectOptionPreview)
      | undefined;
    const preview = getOptionPreview?.(option);

    return (
      <div className={styles.typographyOption}>
        <span className={styles.typographyLabel}>{label}</span>
        <span className={clsx(styles.typographyPreview, preview?.className)} style={preview?.style}>
          Sample text
        </span>
      </div>
    );
  }

  return label;
}

function renderSelectValue(
  field: SelectFieldSectionProps["field"],
  ctx: CharacteristicsContext,
  selectedKey: string | null,
): ReactNode {
  if (!selectedKey) {
    return null;
  }

  const option = getSelectOptionByKey(field.options, selectedKey);
  if (option === undefined) {
    return null;
  }

  const renderValue = field.renderValue as
    | ((ctx: CharacteristicsContext, value: string | number) => ReactNode)
    | undefined;

  if (renderValue) {
    return renderValue(ctx, option);
  }

  if (field.display === "typographyVariant") {
    const label = getOptionLabel(field, option);
    const getOptionPreview = field.getOptionPreview as
      | ((value: SelectOptionValue) => SelectOptionPreview)
      | undefined;
    const preview = getOptionPreview?.(option);

    return (
      <span className={styles.typographyValue}>
        <span className={styles.typographyValueLabel}>{label}</span>
        <span
          className={clsx(styles.typographyValuePreview, preview?.className)}
          style={preview?.style}
        >
          Aa
        </span>
      </span>
    );
  }

  return getOptionLabel(field, option);
}

function renderSelectItems(field: SelectFieldSectionProps["field"]) {
  const renderItem = (option: SelectOptionValue) => (
    <ListBox.Item
      key={String(option)}
      id={String(option)}
      textValue={getOptionLabel(field, option)}
    >
      {renderSelectOptionContent(field, option)}
    </ListBox.Item>
  );

  if (field.optionGroups?.length) {
    return field.optionGroups.map((group) => (
      <ListBox.Section key={group.title}>
        <Header>{group.title}</Header>
        {group.options.map((option) => renderItem(option))}
      </ListBox.Section>
    ));
  }

  return field.options.map((option) => renderItem(option));
}

export function SelectFieldSection({ field, ctx, currentValue }: SelectFieldSectionProps) {
  if (field.display === "iconToggle") {
    const layout = getLayoutForMode(ctx.block.layout, ctx.qubixMode);
    const isTextAlign = field.iconVariant === "text";

    if (isTextAlign) {
      const resolvedTextAlign = resolveTypographyTextAlign(
        { textAlign: currentValue as TextAlign | readonly TextAlign[] | undefined },
        layout,
        ctx.qubixMode,
      );

      return (
        <AlignmentToggleGroup
          label={field.label}
          labelResponsive={field.responsive}
          value={resolvedTextAlign}
          options={field.options as readonly TextAlign[]}
          icons={TEXT_ALIGN_ICONS}
          ariaLabel={field.label}
          onChange={(option) => {
            ctx.setProp(field.key, option, getSetPropOptions(field));
          }}
        />
      );
    }

    const resolvedBlockAlign = (currentValue as Layout | undefined) ?? "left";

    return (
      <AlignmentToggleGroup
        label={field.label}
        labelResponsive={field.responsive}
        value={resolvedBlockAlign}
        options={field.options as readonly Layout[]}
        icons={BLOCK_ALIGN_ICONS}
        ariaLabel={field.label}
        onChange={(option) => {
          ctx.setProp(field.key, option, getSetPropOptions(field));
        }}
      />
    );
  }

  const selectedKey = currentValue != null ? String(currentValue) : null;

  return (
    <div>
      <CharacteristicFieldLabel field={field} />
      <Select
        selectedKey={selectedKey}
        variant="secondary"
        fullWidth
        onSelectionChange={(key) => {
          const option = getSelectOptionByKey(field.options, String(key ?? ""));
          if (option === undefined) return;
          ctx.setProp(field.key, option, getSetPropOptions(field));
        }}
      >
        <Select.Trigger>
          <Select.Value>{renderSelectValue(field, ctx, selectedKey)}</Select.Value>
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>{renderSelectItems(field)}</ListBox>
        </Select.Popover>
      </Select>
    </div>
  );
}
