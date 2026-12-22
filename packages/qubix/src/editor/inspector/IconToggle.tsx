import { t, type MessageKey } from "@qubix-editor/locale";
import {
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignHorizontalJustifyStart,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignJustify,
  TextAlignStart,
  type LucideIcon,
} from "lucide-react";

import styles from "./inspector.module.css";

const TEXT_ALIGN_ICONS: Record<string, LucideIcon> = {
  left: TextAlignStart,
  center: TextAlignCenter,
  right: TextAlignEnd,
  justify: TextAlignJustify,
};

const BLOCK_ALIGN_ICONS: Record<string, LucideIcon> = {
  left: AlignHorizontalJustifyStart,
  center: AlignHorizontalJustifyCenter,
  right: AlignHorizontalJustifyEnd,
};

const ALIGNMENT_ARIA_KEYS: Record<string, MessageKey> = {
  left: "properties.alignmentLeft",
  center: "properties.alignmentCenter",
  right: "properties.alignmentRight",
};

export function IconToggle({
  value,
  options,
  variant = "text",
  stretch = true,
  ariaLabel,
  onChange,
}: {
  value?: string;
  options: readonly string[];
  variant?: "text" | "block";
  stretch?: boolean;
  ariaLabel: string;
  onChange: (value: string) => void;
}) {
  const icons = variant === "block" ? BLOCK_ALIGN_ICONS : TEXT_ALIGN_ICONS;

  return (
    <div
      className={styles.iconToggle}
      data-icon-toggle=""
      data-stretch={stretch ? "true" : undefined}
      role="group"
      aria-label={ariaLabel}
    >
      {options.map((option) => {
        const Icon = icons[option];
        const ariaKey = ALIGNMENT_ARIA_KEYS[option];
        const label = ariaKey ? t(ariaKey) : option;

        return (
          <button
            key={option}
            type="button"
            aria-label={label}
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {Icon ? <Icon /> : option}
          </button>
        );
      })}
    </div>
  );
}
