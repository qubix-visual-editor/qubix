import "../overlayTokens.css";
import "../inspectorHero.css";
import { ListBox, Select } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { Bold, Italic, Link2, List, ListOrdered, Underline, Unlink } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import {
  getModalLinkDisplayValue,
  normalizeActionNames,
} from "../../document/links/linkTypeOptions";
import { parseActionNameFromHref, parseModalIdFromHref } from "../../document/links/modalLinkHref";
import { EditorSelect } from "../ui/EditorSelect";

import { isRichTextChromeTarget, preventRichTextToolbarBlur } from "./richTextChrome";
import { useRichTextFormatToolbarPosition } from "./useRichTextFormatToolbarPosition";

import styles from "./richTextToolbar.module.css";

import type { RichTextHeadingLevel, RichTextMarks } from "./getRichTextMarks";
import type { EmbeddedEnvironment } from "../provider/context";

const GRID_COLUMNS = 5;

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

function headingTriggerLabel(paragraph: boolean, headingLevel: RichTextHeadingLevel | null) {
  if (headingLevel !== null) {
    return `H${headingLevel}`;
  }
  if (paragraph) {
    return "P";
  }
  return "Aa";
}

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
        className={`${styles.swatch} ${styles.swatchEmpty}${size === "sm" ? ` ${styles.swatchSm}` : ""}`}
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

function useOptionPopover(
  isOpen: boolean,
  activeOptionIndex: number,
  optionRefs: React.RefObject<(HTMLButtonElement | null)[]>,
  close: (restoreFocus?: boolean) => void,
) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const focusIndex = activeOptionIndex >= 0 ? activeOptionIndex : 0;
    const option = optionRefs.current[focusIndex];
    option?.focus();
    const toolbar = option?.closest<HTMLElement>("[data-rich-text-format-toolbar]");

    const handlePointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || !toolbar?.contains(event.target)) {
        close(false);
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
    toolbar?.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      toolbar?.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeOptionIndex, close, isOpen, optionRefs]);
}

function HeadingPopover({
  paragraph,
  headingLevel,
  openUpward,
  onSetParagraph,
  onSetHeading,
  onRestoreFocus,
}: {
  paragraph: boolean;
  headingLevel: RichTextHeadingLevel | null;
  openUpward: boolean;
  onSetParagraph: () => void;
  onSetHeading: (level: RichTextHeadingLevel) => void;
  onRestoreFocus: () => void;
}) {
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

  useOptionPopover(isOpen, activeOptionIndex, optionRefs, close);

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
          {headingTriggerLabel(paragraph, headingLevel)}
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
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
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

function ColorPopover({
  color,
  presets,
  openUpward,
  onSetColor,
  onUnsetColor,
  onRestoreFocus,
}: {
  color: string | null;
  presets: readonly string[];
  openUpward: boolean;
  onSetColor: (color: string) => void;
  onUnsetColor: () => void;
  onRestoreFocus: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const colorLabel = t("richText.format.color");
  const defaultLabel = t("richText.format.colorDefault");
  const options = [null, ...presets] as const;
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

  useOptionPopover(isOpen, activeOptionIndex, optionRefs, close);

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
          className={`${styles.panel} ${styles.colorPanel}${openUpward ? ` ${styles.panelUpward}` : ""}`}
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
                  className={`${styles.swatchButton}${isActive ? ` ${styles.swatchButtonActive}` : ""}`}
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

function LinkPopover({
  isLinkActive,
  linkHref,
  openUpward,
  environment,
  onSetLink,
  onUnsetLink,
  onRestoreFocus,
}: {
  isLinkActive: boolean;
  linkHref: string | null;
  openUpward: boolean;
  environment: EmbeddedEnvironment;
  onSetLink: (href: string) => void;
  onUnsetLink: () => void;
  onRestoreFocus: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [href, setHref] = useState("");
  const panelId = useId();
  const actionNames = normalizeActionNames(environment.actionNames ?? []);
  const modalOptions = Object.entries(environment.pageConfig.modals ?? {}).map(([id, modal]) => ({
    id,
    title: modal.title?.trim() || id,
  }));
  const hasModalOptions = modalOptions.length > 0;
  const hasActionOptions = actionNames.length > 0;
  const selectedModalId = parseModalIdFromHref(href);
  const selectedActionName = parseActionNameFromHref(href);
  const isModalSelected = selectedModalId.length > 0;
  const isActionSelected = selectedActionName.length > 0;
  const firstModalId = modalOptions[0]?.id;
  const firstActionName = actionNames[0];

  const close = useCallback(
    (restoreFocus = true) => {
      setIsOpen(false);
      if (restoreFocus) {
        onRestoreFocus();
      }
    },
    [onRestoreFocus],
  );

  const open = useCallback(() => {
    setHref(linkHref ?? "");
    setIsOpen(true);
  }, [linkHref]);

  const toggle = useCallback(() => {
    if (isOpen) {
      close();
      return;
    }
    open();
  }, [close, isOpen, open]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!isRichTextChromeTarget(event.target)) {
        close(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [close, isOpen]);

  const applyHref = useCallback(
    (nextHref: string) => {
      const trimmed = nextHref.trim();
      if (!trimmed) {
        if (isLinkActive) {
          onUnsetLink();
          close(false);
          return;
        }
        close();
        return;
      }
      onSetLink(trimmed);
      close(false);
    },
    [close, isLinkActive, onSetLink, onUnsetLink],
  );

  const handleApply = useCallback(
    (event?: FormEvent) => {
      event?.preventDefault();
      applyHref(href);
    },
    [applyHref, href],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    },
    [close],
  );

  function selectType(type: "url" | "modal" | "action") {
    if (type === "url") {
      setHref(isModalSelected || isActionSelected ? "" : href);
      return;
    }

    if (type === "modal" && firstModalId) {
      const nextHref = `modal://${firstModalId}`;
      setHref(nextHref);
      onSetLink(nextHref);
      close(false);
      return;
    }

    if (type === "action" && firstActionName) {
      const nextHref = `action://${firstActionName}`;
      setHref(nextHref);
      onSetLink(nextHref);
      close(false);
    }
  }

  return (
    <div className={styles.popoverRoot}>
      <button
        type="button"
        className={styles.iconButton}
        onClick={toggle}
        aria-label={t("link.label")}
        title={t("link.label")}
        aria-pressed={isLinkActive}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
      >
        <Link2 size={16} strokeWidth={2} aria-hidden />
      </button>
      {isOpen ? (
        <form
          id={panelId}
          className={`${styles.panel} ${styles.linkPanel}${openUpward ? ` ${styles.panelUpward}` : ""}`}
          onClick={(event) => event.stopPropagation()}
          onSubmit={handleApply}
        >
          <div className={styles.linkForm}>
            {hasModalOptions || hasActionOptions ? (
              <div className={styles.linkTypes} role="radiogroup" aria-label={t("link.typeAria")}>
                <button
                  type="button"
                  className={styles.typeButton}
                  role="radio"
                  aria-checked={!isModalSelected && !isActionSelected}
                  aria-pressed={!isModalSelected && !isActionSelected}
                  onClick={() => selectType("url")}
                >
                  {t("link.urlShort")}
                </button>
                {hasModalOptions ? (
                  <button
                    type="button"
                    className={styles.typeButton}
                    role="radio"
                    aria-checked={isModalSelected}
                    aria-pressed={isModalSelected}
                    onClick={() => selectType("modal")}
                  >
                    {t("preview.modalFallbackTitle")}
                  </button>
                ) : null}
                {hasActionOptions ? (
                  <button
                    type="button"
                    className={styles.typeButton}
                    role="radio"
                    aria-checked={isActionSelected}
                    aria-pressed={isActionSelected}
                    onClick={() => selectType("action")}
                  >
                    {t("link.eventShort")}
                  </button>
                ) : null}
              </div>
            ) : null}
            <div className={styles.linkRow}>
              {isModalSelected ? (
                <div className={styles.linkSelect} data-rich-text-link-overlay="">
                  <Select
                    aria-label={t("preview.modalFallbackTitle")}
                    selectedKey={selectedModalId || firstModalId}
                    variant="secondary"
                    fullWidth
                    onSelectionChange={(key) => {
                      if (key == null) return;
                      const nextHref = `modal://${String(key)}`;
                      setHref(nextHref);
                      onSetLink(nextHref);
                      close(false);
                    }}
                  >
                    <EditorSelect richText>
                      <ListBox>
                        {modalOptions.map((option) => (
                          <ListBox.Item key={option.id} id={option.id} textValue={option.title}>
                            {getModalLinkDisplayValue(
                              environment.pageConfig.modals ?? {},
                              option.id,
                            )}
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </EditorSelect>
                  </Select>
                </div>
              ) : isActionSelected ? (
                <div className={styles.linkSelect} data-rich-text-link-overlay="">
                  <Select
                    aria-label={t("link.eventShort")}
                    selectedKey={selectedActionName || firstActionName}
                    variant="secondary"
                    fullWidth
                    onSelectionChange={(key) => {
                      if (key == null) return;
                      const nextHref = `action://${String(key)}`;
                      setHref(nextHref);
                      onSetLink(nextHref);
                      close(false);
                    }}
                  >
                    <EditorSelect richText>
                      <ListBox>
                        {actionNames.map((name) => (
                          <ListBox.Item key={name} id={name} textValue={name}>
                            {name}
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </EditorSelect>
                  </Select>
                </div>
              ) : (
                <input
                  autoFocus
                  className={styles.linkInput}
                  value={href}
                  placeholder={t("link.placeholder")}
                  aria-label={t("link.label")}
                  onChange={(event) => setHref(event.target.value)}
                  onKeyDown={handleKeyDown}
                />
              )}
              {!isModalSelected && !isActionSelected ? (
                <button type="submit" className={styles.applyButton}>
                  {t("link.apply")}
                </button>
              ) : null}
              {isLinkActive ? (
                <button
                  type="button"
                  className={`${styles.iconButton} ${styles.removeButton}`}
                  aria-label={t("link.remove")}
                  title={t("link.remove")}
                  onClick={() => {
                    onUnsetLink();
                    close(false);
                  }}
                >
                  <Unlink size={16} strokeWidth={2} aria-hidden />
                </button>
              ) : null}
            </div>
          </div>
        </form>
      ) : null}
    </div>
  );
}

export function RichTextFormatToolbar({
  marks,
  presets,
  environment,
  getSelectionClientRect,
  onBold,
  onItalic,
  onUnderline,
  onBulletList,
  onOrderedList,
  onParagraph,
  onHeading,
  onColor,
  onUnsetColor,
  onLink,
  onUnsetLink,
  onRestoreFocus,
}: {
  marks: RichTextMarks;
  presets: readonly string[];
  environment: EmbeddedEnvironment;
  getSelectionClientRect: () => DOMRect | null;
  onBold: () => void;
  onItalic: () => void;
  onUnderline: () => void;
  onBulletList: () => void;
  onOrderedList: () => void;
  onParagraph: () => void;
  onHeading: (level: RichTextHeadingLevel) => void;
  onColor: (color: string) => void;
  onUnsetColor: () => void;
  onLink: (href: string) => void;
  onUnsetLink: () => void;
  onRestoreFocus: () => void;
}) {
  const { toolbarRef, position } = useRichTextFormatToolbarPosition({
    active: true,
    getSelectionClientRect,
  });
  const openPanelsUpward = position?.openPanelsUpward ?? false;

  return (
    <div
      ref={toolbarRef}
      className={`${styles.anchor}${!position?.visible ? ` ${styles.anchorHidden}` : ""}${
        position?.animate ? ` ${styles.anchorAnimate}` : ""
      }`}
      data-rich-text-format-toolbar=""
      data-theme="light"
      style={position ? { top: position.top, left: position.left } : { top: 0, left: 8 }}
      onMouseDown={(event) => {
        preventRichTextToolbarBlur(event);
        event.stopPropagation();
      }}
      onClick={(event) => {
        event.stopPropagation();
      }}
    >
      <div className={styles.toolbar} role="toolbar" aria-label={t("richText.heading.label")}>
        <HeadingPopover
          paragraph={marks.paragraph}
          headingLevel={marks.headingLevel}
          openUpward={openPanelsUpward}
          onSetParagraph={onParagraph}
          onSetHeading={onHeading}
          onRestoreFocus={onRestoreFocus}
        />
        <div className={styles.separator} aria-hidden />
        <button
          type="button"
          className={styles.iconButton}
          onClick={onBold}
          aria-label={t("richText.format.bold")}
          title={t("richText.format.bold")}
          aria-pressed={marks.bold}
        >
          <Bold size={16} strokeWidth={2} aria-hidden />
        </button>
        <button
          type="button"
          className={styles.iconButton}
          onClick={onItalic}
          aria-label={t("richText.format.italic")}
          title={t("richText.format.italic")}
          aria-pressed={marks.italic}
        >
          <Italic size={16} strokeWidth={2} aria-hidden />
        </button>
        <button
          type="button"
          className={styles.iconButton}
          onClick={onUnderline}
          aria-label={t("richText.format.underline")}
          title={t("richText.format.underline")}
          aria-pressed={marks.underline}
        >
          <Underline size={16} strokeWidth={2} aria-hidden />
        </button>
        <ColorPopover
          color={marks.color}
          presets={presets}
          openUpward={openPanelsUpward}
          onSetColor={onColor}
          onUnsetColor={onUnsetColor}
          onRestoreFocus={onRestoreFocus}
        />
        <div className={styles.separator} aria-hidden />
        <button
          type="button"
          className={styles.iconButton}
          onClick={onBulletList}
          aria-label={t("richText.format.bulletList")}
          title={t("richText.format.bulletList")}
          aria-pressed={marks.bulletList}
        >
          <List size={16} strokeWidth={2} aria-hidden />
        </button>
        <button
          type="button"
          className={styles.iconButton}
          onClick={onOrderedList}
          aria-label={t("richText.format.orderedList")}
          title={t("richText.format.orderedList")}
          aria-pressed={marks.orderedList}
        >
          <ListOrdered size={16} strokeWidth={2} aria-hidden />
        </button>
        <div className={styles.separator} aria-hidden />
        <LinkPopover
          isLinkActive={marks.link}
          linkHref={marks.linkHref}
          openUpward={openPanelsUpward}
          environment={environment}
          onSetLink={onLink}
          onUnsetLink={onUnsetLink}
          onRestoreFocus={onRestoreFocus}
        />
      </div>
    </div>
  );
}
