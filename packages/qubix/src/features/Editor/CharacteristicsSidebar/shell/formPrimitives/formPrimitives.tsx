import { Input } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { RotateCcw } from "lucide-react";
import { type ReactNode } from "react";

import { type DeviceLayout, type Layout } from "@/validation";

import { type PaddingField } from "../../../lib/paddingValue";
import { NUMBER_INPUT_STEP } from "../../numberInputConstants";
import {
  AlignmentToggleGroup,
  BLOCK_ALIGN_ICONS,
  BLOCK_ALIGN_OPTIONS,
  FieldLabel,
  ResetFieldButton,
  ResponsiveLabelContent,
} from "../../shared";
import { PaddingBoxModel } from "../PaddingBoxModel";

import styles from "./styles.module.scss";

export function SectionTitle({
  children,
  responsive,
}: {
  children: ReactNode;
  responsive?: boolean;
}) {
  return (
    <label className={styles.sectionTitle}>
      {responsive ? <ResponsiveLabelContent>{children}</ResponsiveLabelContent> : children}
    </label>
  );
}

export { FieldLabel };

type ResettableNumberInputProps = {
  label: string;
  labelResponsive?: boolean;
  value: number | null | undefined;
  placeholder?: string;
  showReset?: boolean;
  /** Figma-style single-row control with muted prefix (e.g. W / H). */
  compact?: boolean;
  prefix?: string;
  onChange: (value: string) => void;
  onReset?: () => void;
};

export function ResettableNumberInput({
  label,
  labelResponsive,
  value,
  placeholder,
  showReset = false,
  compact = false,
  prefix,
  onChange,
  onReset,
}: ResettableNumberInputProps) {
  const resolvedPlaceholder = placeholder ?? t("properties.notSet");
  const hasValue = value != null;

  if (compact) {
    return (
      <div className={styles.fieldRoot}>
        <div className={clsx(styles.compactField, hasValue && styles.hasValue)}>
          {prefix ? (
            <span className={styles.prefix} aria-hidden>
              {prefix}
            </span>
          ) : null}
          <input
            className={styles.compactInput}
            step={NUMBER_INPUT_STEP}
            type="number"
            value={value?.toString() || ""}
            placeholder={resolvedPlaceholder}
            aria-label={label}
            onChange={(event) => onChange(event.target.value)}
          />
          {showReset ? (
            <button
              type="button"
              className={styles.compactReset}
              disabled={!hasValue}
              aria-label={t("properties.reset")}
              onClick={() => onReset?.()}
            >
              <RotateCcw />
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  const input = (
    <Input
      step={NUMBER_INPUT_STEP}
      type="number"
      value={value?.toString() || ""}
      placeholder={resolvedPlaceholder}
      variant="secondary"
      fullWidth
      className={styles.numberInput}
      aria-label={label}
      onChange={(event) => onChange(event.target.value)}
    />
  );

  return (
    <div className={styles.fieldRoot}>
      <FieldLabel responsive={labelResponsive}>{label}</FieldLabel>
      {showReset ? (
        <div className={styles.inputRow}>
          <div className={styles.inputGrow}>{input}</div>
          <ResetFieldButton isDisabled={!hasValue} onPress={() => onReset?.()} />
        </div>
      ) : (
        input
      )}
    </div>
  );
}

type PaddingGridProps = {
  layout?: DeviceLayout;
  onChange: (field: PaddingField, value: string) => void;
  onReset?: () => void;
};

export function PaddingGrid({ onReset, ...props }: PaddingGridProps) {
  return <PaddingBoxModel {...props} onReset={onReset} />;
}

type AlignmentTabsProps = {
  label?: string;
  labelResponsive?: boolean;
  /** Icon strip only — Figma-like, no visible label. */
  iconsOnly?: boolean;
  value?: Layout;
  onChange: (alignment: Layout) => void;
};

export function AlignmentTabs({
  label,
  labelResponsive,
  iconsOnly = false,
  value,
  onChange,
}: AlignmentTabsProps) {
  const resolvedLabel = label ?? t("properties.alignment");

  return (
    <AlignmentToggleGroup
      label={resolvedLabel}
      labelResponsive={labelResponsive}
      value={value}
      options={BLOCK_ALIGN_OPTIONS}
      icons={BLOCK_ALIGN_ICONS}
      ariaLabel={resolvedLabel}
      layout={iconsOnly ? "icons" : "row"}
      onChange={onChange}
    />
  );
}
