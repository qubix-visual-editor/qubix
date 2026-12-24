import { Tooltip } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import { useEditorSettings } from "@/shared/editorApiContext";

import { floatingChromeStyles } from "../styles";

import { isRichTextChromeTarget } from "./richTextChrome";

import styles from "./RichTextColorPopover.module.scss";

const GRID_COLUMNS = 5;

function isLightColor(color: string): boolean {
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
        className={clsx(styles.swatch, styles.swatchEmpty, size === "sm" && styles.swatchSm)}
        aria-hidden
      />
    );
  }

  return (
    <span
      className={clsx(
        styles.swatch,
        size === "sm" && styles.swatchSm,
        isLightColor(color) && styles.swatchLight,
      )}
      style={{ background: color }}
      aria-hidden
    />
  );
}

type RichTextColorPopoverProps = {
  color: string | null;
  openUpward?: boolean;
  onSetColor: (color: string) => void;
  onUnsetColor: () => void;
  onRestoreFocus: () => void;
};

export function RichTextColorPopover({
  color,
  openUpward = false,
  onSetColor,
  onUnsetColor,
  onRestoreFocus,
}: RichTextColorPopoverProps) {
  const { colorPresets } = useEditorSettings();
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const colorLabel = t("richText.format.color");
  const defaultLabel = t("richText.format.colorDefault");
  const options = useMemo(() => [null, ...colorPresets] as const, [colorPresets]);
  const hasColor = color !== null;

  const close = useCallback(
    (restoreFocus = true) => {
      setIsOpen(false);
      if (restoreFocus) {
        onRestoreFocus();
      }
    },
    [onRestoreFocus],
  );

  const toggle = useCallback(() => {
    if (isOpen) {
      close();
      return;
    }
    setIsOpen(true);
  }, [close, isOpen]);

  const activeOptionIndex = options.findIndex((preset) =>
    preset === null ? !hasColor : color?.toLowerCase() === preset.toLowerCase(),
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const focusIndex = activeOptionIndex >= 0 ? activeOptionIndex : 0;
    optionRefs.current[focusIndex]?.focus();

    const handlePointerDown = (event: PointerEvent) => {
      if (!isRichTextChromeTarget(event.target)) {
        close();
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeOptionIndex, close, isOpen]);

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

  const focusOption = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(index, options.length - 1));
      optionRefs.current[clamped]?.focus();
    },
    [options.length],
  );

  const handleOptionKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      const columns = GRID_COLUMNS;
      const row = Math.floor(index / columns);
      const col = index % columns;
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
          const next = (row + 1) * columns + col;
          focusOption(Math.min(next, lastIndex));
          break;
        }
        case "ArrowUp": {
          event.preventDefault();
          if (row === 0) {
            break;
          }
          focusOption((row - 1) * columns + col);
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
    <div className={styles.root}>
      <Tooltip delay={300}>
        <Tooltip.Trigger>
          <button
            type="button"
            className={clsx(
              floatingChromeStyles.iconButton,
              isOpen || hasColor
                ? floatingChromeStyles.iconButtonActive
                : floatingChromeStyles.iconButtonInactive,
            )}
            onClick={toggle}
            aria-label={colorLabel}
            aria-haspopup="menu"
            aria-expanded={isOpen}
            aria-controls={isOpen ? panelId : undefined}
          >
            <ColorSwatch color={color} size="sm" />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Content>{colorLabel}</Tooltip.Content>
      </Tooltip>

      {isOpen ? (
        <div
          id={panelId}
          className={clsx(styles.panel, openUpward && styles.panelUpward)}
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
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  type="button"
                  role="menuitemradio"
                  title={label}
                  aria-label={label}
                  aria-checked={isActive}
                  tabIndex={-1}
                  className={clsx(styles.swatchButton, isActive && styles.swatchButtonActive)}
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
