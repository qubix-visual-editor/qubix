import { t, type MessageKey } from "@qubix-editor/locale";
import clsx from "clsx";
import { useUnit } from "effector-react";
import { createElement, type ComponentType } from "react";

import { getValueForMode } from "@/integration";

import { $mode } from "../../../models";
import { FieldLabel } from "../FieldLabel";

import styles from "./styles.module.scss";

type AlignmentToggleGroupProps<T extends string> = {
  label: string;
  labelResponsive?: boolean;
  value?: T | readonly T[];
  options: readonly T[];
  icons: Record<T, ComponentType<{ className?: string }>>;
  ariaLabel: string;
  layout?: "row" | "stacked" | "icons";
  onChange: (value: T) => void;
};

const ALIGNMENT_ARIA_KEYS: Record<string, MessageKey> = {
  left: "properties.alignmentLeft",
  center: "properties.alignmentCenter",
  right: "properties.alignmentRight",
};

function resolveAlignmentAriaLabel(option: string): string {
  const key = ALIGNMENT_ARIA_KEYS[option];
  return key ? t(key) : option;
}

function resolveToggleValue<T extends string>(
  value: T | readonly T[] | undefined,
  fallback: T,
  mode: "desktop" | "mobile",
): T {
  if (value == null) {
    return fallback;
  }

  if (Array.isArray(value)) {
    return getValueForMode(value, mode);
  }

  return value as T;
}

export function AlignmentToggleGroup<T extends string>({
  label,
  labelResponsive,
  value,
  options,
  icons,
  ariaLabel,
  layout = "row",
  onChange,
}: AlignmentToggleGroupProps<T>) {
  const editorMode = useUnit($mode);
  const selectedValue = resolveToggleValue(value, options[0], editorMode);

  const toggleGroup = (
    <div className={styles.toggleGroup} role="group" aria-label={ariaLabel}>
      {options.map((option) => {
        const Icon = icons[option];
        const isSelected = selectedValue === option;

        return (
          <button
            key={option}
            type="button"
            className={clsx(
              styles.toggleButton,
              isSelected ? styles.toggleButtonActive : styles.toggleButtonInactive,
            )}
            aria-label={resolveAlignmentAriaLabel(option)}
            aria-pressed={isSelected}
            onClick={() => onChange(option)}
          >
            {createElement(Icon)}
          </button>
        );
      })}
    </div>
  );

  if (layout === "icons") {
    return <div className={styles.iconsRoot}>{toggleGroup}</div>;
  }

  if (layout === "stacked") {
    return (
      <div className={styles.stackedRoot}>
        <FieldLabel responsive={labelResponsive} className={styles.stackedLabel}>
          {label}
        </FieldLabel>
        {toggleGroup}
      </div>
    );
  }

  return (
    <div className={styles.rowRoot}>
      <FieldLabel variant="inline" responsive={labelResponsive}>
        {label}
      </FieldLabel>
      <div className={styles.rowGrow}>{toggleGroup}</div>
    </div>
  );
}
