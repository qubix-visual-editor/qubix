import { t } from "@qubix-editor/locale";
import { useCallback, type KeyboardEvent } from "react";

import { useOptionPopover, type ToolbarPopover } from "./useOptionPopover";

import styles from "../richTextToolbar.module.css";

import type { RichTextHeadingLevel } from "../getRichTextMarks";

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

function headingTriggerLabel(
  paragraph: boolean,
  headingLevel: RichTextHeadingLevel | null,
  named: boolean,
) {
  if (headingLevel !== null) {
    const labels = {
      1: "richText.heading.h1",
      2: "richText.heading.h2",
      3: "richText.heading.h3",
    } as const;

    return named ? t(labels[headingLevel]) : `H${headingLevel}`;
  }

  if (paragraph) {
    return named ? t("richText.heading.paragraph") : "P";
  }

  return named ? t("richText.heading.label") : "Aa";
}

export function HeadingPopover({
  paragraph,
  headingLevel,
  openUpward,
  onSetParagraph,
  onSetHeading,
  popover,
  named = false,
}: {
  paragraph: boolean;
  headingLevel: RichTextHeadingLevel | null;
  openUpward: boolean;
  onSetParagraph: () => void;
  onSetHeading: (level: RichTextHeadingLevel) => void;
  popover: ToolbarPopover;
  named?: boolean;
}) {
  const hasCurrentBlockStyle = paragraph || headingLevel !== null;
  const styleLabel = t("richText.heading.label");

  const activeOptionIndex = HEADING_OPTIONS.findIndex(({ key }) =>
    key === "paragraph" ? paragraph : headingLevel === key,
  );

  const { isOpen, panelId, close, toggle } = popover;
  const { registerOption, focusOption } = useOptionPopover(
    activeOptionIndex,
    HEADING_OPTIONS.length,
    isOpen,
  );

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
    <div className={styles.popoverRoot}>
      <button
        type="button"
        className={`${styles.headingTrigger}${
          isOpen || hasCurrentBlockStyle ? ` ${styles.headingCurrent}` : ""
        }`}
        onClick={toggle}
        aria-label={styleLabel}
        title={styleLabel}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
      >
        <span className={styles.headingLabel} aria-hidden>
          {headingTriggerLabel(paragraph, headingLevel, named)}
        </span>
      </button>
      {isOpen ? (
        <div
          id={panelId}
          className={`${styles.panel}${openUpward ? ` ${styles.panelUpward}` : ""}`}
          role="menu"
          aria-label={styleLabel}
          onClick={(event) => event.stopPropagation()}
        >
          {HEADING_OPTIONS.map(({ key, labelKey, optionClassName }, index) => {
            const isActive = key === "paragraph" ? paragraph : headingLevel === key;

            return (
              <button
                key={String(key)}
                ref={(element) => registerOption(index, element)}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                tabIndex={-1}
                className={`${styles.option}${optionClassName ? ` ${optionClassName}` : ""}${
                  isActive ? ` ${styles.optionActive}` : ""
                }`}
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
