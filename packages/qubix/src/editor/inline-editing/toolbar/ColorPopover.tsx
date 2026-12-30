import { t } from "@qubix-editor/locale";
import { useCallback, type KeyboardEvent } from "react";

import { useOptionPopover, type ToolbarPopover } from "./useOptionPopover";

import styles from "../richTextToolbar.module.css";

const GRID_COLUMNS = 5;

function isLightColor(color: string) {
  if (!color.startsWith("#") || color.length < 7) {
    return false;
  }

  const r = parseInt(color.slice(1, 3), 16);
  const g = parseInt(color.slice(3, 5), 16);
  const b = parseInt(color.slice(5, 7), 16);

  return r * 0.299 + g * 0.587 + b * 0.114 > 200;
}

function ColorSwatch({ color, size = "md" }: { color: string | null; size?: "sm" | "md" }) {
  if (!color) {
    return (
      <span
        className={`${styles.swatch} ${styles.swatchEmpty}${
          size === "sm" ? ` ${styles.swatchSm}` : ""
        }`}
        aria-hidden
      />
    );
  }

  return (
    <span
      className={`${styles.swatch}${size === "sm" ? ` ${styles.swatchSm}` : ""}${
        isLightColor(color) ? ` ${styles.swatchLight}` : ""
      }`}
      style={{ background: color }}
      aria-hidden
    />
  );
}

export function ColorPopover({
  color,
  presets,
  openUpward,
  onSetColor,
  onUnsetColor,
  popover,
}: {
  color: string | null;
  presets: readonly string[];
  openUpward: boolean;
  onSetColor: (color: string) => void;
  onUnsetColor: () => void;
  popover: ToolbarPopover;
}) {
  const colorLabel = t("richText.format.color");
  const defaultLabel = t("richText.format.colorDefault");
  const options = [null, ...presets] as const;
  const hasColor = color !== null;
  const activeOptionIndex = options.findIndex((preset) =>
    preset === null ? !hasColor : color?.toLowerCase() === preset.toLowerCase(),
  );
  const { isOpen, panelId, close, toggle } = popover;
  const { registerOption, focusOption } = useOptionPopover(
    activeOptionIndex,
    options.length,
    isOpen,
  );
  const handleSelect = useCallback(
    (preset: string | null) => {
      if (preset === null) {
        onUnsetColor();
      } else {
        onSetColor(preset);
      }

      close(false);
    },
    [close, onSetColor, onUnsetColor],
  );
  const handleOptionKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      const row = Math.floor(index / GRID_COLUMNS);
      const col = index % GRID_COLUMNS;
      const lastIndex = options.length - 1;

      switch (event.key) {
        case "ArrowRight":
          event.preventDefault();
          focusOption(Math.min(index + 1, lastIndex));

          break;
        case "ArrowLeft":
          event.preventDefault();
          focusOption(Math.max(index - 1, 0));

          break;
        case "ArrowDown": {
          event.preventDefault();

          const next = (row + 1) * GRID_COLUMNS + col;

          focusOption(Math.min(next, lastIndex));

          break;
        }

        case "ArrowUp": {
          event.preventDefault();

          if (row === 0) {
            break;
          }

          focusOption((row - 1) * GRID_COLUMNS + col);

          break;
        }

        case "Home":
          event.preventDefault();
          focusOption(0);

          break;
        case "End":
          event.preventDefault();
          focusOption(lastIndex);

          break;
        default:
          break;
      }
    },
    [focusOption, options.length],
  );

  return (
    <div className={styles.popoverRoot}>
      <button
        type="button"
        className={styles.iconButton}
        onClick={toggle}
        aria-label={colorLabel}
        title={colorLabel}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        aria-pressed={isOpen || hasColor}
      >
        <ColorSwatch color={color} size="sm" />
      </button>
      {isOpen ? (
        <div
          id={panelId}
          className={`${styles.panel} ${styles.colorPanel}${
            openUpward ? ` ${styles.panelUpward}` : ""
          }`}
          role="menu"
          aria-label={colorLabel}
          onClick={(event) => event.stopPropagation()}
        >
          <div className={styles.grid}>
            {options.map((preset, index) => {
              const isActive =
                preset === null ? !hasColor : color?.toLowerCase() === preset.toLowerCase();
              const label = preset === null ? defaultLabel : preset;

              return (
                <button
                  key={preset ?? "default"}
                  ref={(element) => registerOption(index, element)}
                  type="button"
                  role="menuitemradio"
                  title={label}
                  aria-label={label}
                  aria-checked={isActive}
                  tabIndex={-1}
                  className={`${styles.swatchButton}${
                    isActive ? ` ${styles.swatchButtonActive}` : ""
                  }`}
                  onClick={() => handleSelect(preset)}
                  onKeyDown={(event) => handleOptionKeyDown(event, index)}
                >
                  <ColorSwatch color={preset} />
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
