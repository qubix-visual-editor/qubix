import { Button } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { RotateCcw } from "lucide-react";
import { useRef } from "react";

import { BASE_COLORS_PRESETS } from "../../shared/colorPresets";
import { HeroComboBox } from "../inspector/HeroComboBox";

import styles from "./color.module.css";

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

export function ColorField({
  value,
  presets = BASE_COLORS_PRESETS,
  onChange,
}: {
  value: string;
  presets?: readonly string[];
  onChange: (value?: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.colors}>
      <div className={styles.row}>
        <button
          type="button"
          className={styles.swatch}
          data-filled={value ? "true" : undefined}
          aria-label={t("properties.pickColor")}
          style={value ? { background: value } : undefined}
          onClick={() => inputRef.current?.click()}
        />
        <input
          ref={inputRef}
          type="color"
          className={styles.picker}
          value={cssColorToHex(value)}
          onChange={(event) => onChange(event.target.value)}
        />
        <HeroComboBox
          label={t("properties.pickColor")}
          value={value}
          presets={presets}
          placeholder=""
          className={styles.combo}
          renderItemStart={(color) => (
            <span
              className={`${styles.colorDot} ${isLightColor(color) ? styles.colorDotLight : ""}`}
              style={{ background: color }}
            />
          )}
          onChange={onChange}
        />
        <Button
          isIconOnly
          size="sm"
          variant="secondary"
          className={styles.reset}
          isDisabled={!value}
          aria-label={t("embedded.reset")}
          onPress={() => onChange(undefined)}
        >
          <RotateCcw />
        </Button>
      </div>
    </div>
  );
}
