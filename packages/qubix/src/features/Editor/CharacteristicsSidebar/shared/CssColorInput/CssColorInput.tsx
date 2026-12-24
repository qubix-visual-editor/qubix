import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { useRef } from "react";

import { useEditorSettings } from "@/shared/editorApiContext";

import { CssAutocompleteInput } from "../CssAutocompleteInput";

import styles from "./styles.module.scss";

type CssColorInputProps = {
  label: string;
  labelResponsive?: boolean;
  value?: string;
  presets?: readonly string[];
  onChange: (value: string | undefined) => void;
  onReset?: () => void;
};

const DEFAULT_PICKER_HEX = "#000000";

function componentToHex(value: number): string {
  return Math.max(0, Math.min(255, value)).toString(16).padStart(2, "0");
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${componentToHex(r)}${componentToHex(g)}${componentToHex(b)}`;
}

function cssColorToHex(color: string): string {
  const trimmed = color.trim();

  if (!trimmed) {
    return DEFAULT_PICKER_HEX;
  }

  if (trimmed.startsWith("#")) {
    const hex = trimmed.slice(1);

    if (hex.length === 3) {
      return `#${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`;
    }

    if (hex.length >= 6) {
      return `#${hex.slice(0, 6)}`;
    }
  }

  const rgbMatch = trimmed.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i);

  if (rgbMatch) {
    return rgbToHex(Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3]));
  }

  return DEFAULT_PICKER_HEX;
}

function isLightColor(color: string): boolean {
  if (!color.startsWith("#") || color.length < 7) {
    return false;
  }

  const r = parseInt(color.slice(1, 3), 16);
  const g = parseInt(color.slice(3, 5), 16);
  const b = parseInt(color.slice(5, 7), 16);

  return r * 0.299 + g * 0.587 + b * 0.114 > 200;
}

function ColorDot({ color }: { color: string }) {
  const light = isLightColor(color);

  return (
    <div className={clsx(styles.colorDot, light && styles.light)} style={{ background: color }} />
  );
}

function ColorSwatchPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pickerValue = cssColorToHex(value);

  return (
    <>
      <button
        type="button"
        aria-label={t("properties.pickColor")}
        className={styles.swatchButton}
        style={{
          background: value || "transparent",
          backgroundSize: "8px 8px",
          backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0",
        }}
        onClick={() => inputRef.current?.click()}
      />
      <input
        ref={inputRef}
        type="color"
        className={styles.hiddenColorInput}
        value={pickerValue}
        onChange={(event) => onChange(event.target.value)}
      />
    </>
  );
}

export function CssColorInput({
  label,
  labelResponsive,
  value = "",
  presets,
  onChange,
  onReset,
}: CssColorInputProps) {
  const { colorPresets } = useEditorSettings();

  return (
    <CssAutocompleteInput
      label={label}
      labelResponsive={labelResponsive}
      value={value}
      presets={presets ?? colorPresets}
      placeholder="rgba(0, 0, 0, 0)"
      onChange={onChange}
      onReset={onReset}
      startContent={<ColorSwatchPicker value={value} onChange={onChange} />}
      renderItemStartContent={(color) => <ColorDot color={color} />}
    />
  );
}
