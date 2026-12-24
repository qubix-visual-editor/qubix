import { Tooltip } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { floatingChromeStyles } from "../styles";

import { isRichTextChromeTarget } from "./richTextChrome";

import styles from "./RichTextHeadingPopover.module.scss";

import type { RichTextHeadingLevel } from "./richTextEditingContext";

function headingTriggerLabel(
  paragraph: boolean,
  headingLevel: RichTextHeadingLevel | null,
): string {
  if (headingLevel !== null) {
    return `H${headingLevel}`;
  }
  if (paragraph) {
    return "P";
  }
  return "Aa";
}

type HeadingOption = {
  key: "paragraph" | RichTextHeadingLevel;
  labelKey:
    | "richText.heading.paragraph"
    | "richText.heading.h1"
    | "richText.heading.h2"
    | "richText.heading.h3";
  optionClassName?: string;
};

const HEADING_OPTIONS: HeadingOption[] = [
  { key: "paragraph", labelKey: "richText.heading.paragraph" },
  { key: 1, labelKey: "richText.heading.h1", optionClassName: styles.optionH1 },
  { key: 2, labelKey: "richText.heading.h2", optionClassName: styles.optionH2 },
  { key: 3, labelKey: "richText.heading.h3", optionClassName: styles.optionH3 },
];

type RichTextHeadingPopoverProps = {
  paragraph: boolean;
  headingLevel: RichTextHeadingLevel | null;
  openUpward?: boolean;
  onSetParagraph: () => void;
  onSetHeading: (level: RichTextHeadingLevel) => void;
  onRestoreFocus: () => void;
};

export function RichTextHeadingPopover({
  paragraph,
  headingLevel,
  openUpward = false,
  onSetParagraph,
  onSetHeading,
  onRestoreFocus,
}: RichTextHeadingPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hasCurrentBlockStyle = paragraph || headingLevel !== null;
  const styleLabel = t("richText.heading.label");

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

  const activeOptionIndex = HEADING_OPTIONS.findIndex(({ key }) =>
    key === "paragraph" ? paragraph : headingLevel === key,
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
    (key: HeadingOption["key"]) => {
      if (key === "paragraph") {
        onSetParagraph();
      } else {
        onSetHeading(key);
      }
      close(false);
    },
    [close, onSetHeading, onSetParagraph],
  );

  const focusOption = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(index, HEADING_OPTIONS.length - 1));
    optionRefs.current[clamped]?.focus();
  }, []);

  const handleOptionKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          focusOption(index + 1);
          break;
        case "ArrowUp":
          event.preventDefault();
          focusOption(index - 1);
          break;
        case "Home":
          event.preventDefault();
          focusOption(0);
          break;
        case "End":
          event.preventDefault();
          focusOption(HEADING_OPTIONS.length - 1);
          break;
        default:
          break;
      }
    },
    [focusOption],
  );

  return (
    <div className={styles.root}>
      <Tooltip delay={300}>
        <Tooltip.Trigger>
          <button
            type="button"
            className={clsx(
              floatingChromeStyles.iconButton,
              styles.trigger,
              isOpen
                ? floatingChromeStyles.iconButtonActive
                : hasCurrentBlockStyle
                  ? styles.triggerCurrent
                  : floatingChromeStyles.iconButtonInactive,
            )}
            onClick={toggle}
            aria-label={styleLabel}
            aria-haspopup="menu"
            aria-expanded={isOpen}
            aria-controls={isOpen ? panelId : undefined}
          >
            <span className={styles.triggerLabel} aria-hidden>
              {headingTriggerLabel(paragraph, headingLevel)}
            </span>
          </button>
        </Tooltip.Trigger>
        <Tooltip.Content>{styleLabel}</Tooltip.Content>
      </Tooltip>

      {isOpen ? (
        <div
          id={panelId}
          className={clsx(styles.panel, openUpward && styles.panelUpward)}
          role="menu"
          aria-label={styleLabel}
          onClick={(event) => event.stopPropagation()}
        >
          {HEADING_OPTIONS.map(({ key, labelKey, optionClassName }, index) => {
            const isActive = key === "paragraph" ? paragraph : headingLevel === key;

            return (
              <button
                key={String(key)}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                tabIndex={-1}
                className={clsx(styles.option, optionClassName, isActive && styles.optionActive)}
                onClick={() => handleSelect(key)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
              >
                {t(labelKey)}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
