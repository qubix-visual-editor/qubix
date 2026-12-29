import "../overlayTokens.css";
import "../inspectorHero.css";
import { t } from "@qubix-editor/locale";
import { Bold, Italic, List, ListOrdered, Underline } from "lucide-react";

import { useEditorSession } from "../provider/editorSession";

import { preventRichTextToolbarBlur } from "./richTextChrome";
import { ColorPopover } from "./toolbar/ColorPopover";
import { HeadingPopover } from "./toolbar/HeadingPopover";
import { LinkPopover } from "./toolbar/LinkPopover";
import { useToolbarPopovers } from "./toolbar/useOptionPopover";
import { useRichTextFormatToolbarPosition } from "./useRichTextFormatToolbarPosition";

import styles from "./richTextToolbar.module.css";

import type { RichTextHeadingLevel, RichTextMarks } from "./getRichTextMarks";
import type { EmbeddedEnvironment } from "../provider/context";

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
  const { phone } = useEditorSession();
  const { toolbarRef, position } = useRichTextFormatToolbarPosition({
    active: !phone,
    getSelectionClientRect,
  });
  const popover = useToolbarPopovers(toolbarRef, onRestoreFocus);
  const openPanelsUpward = phone || (position?.openPanelsUpward ?? false);
  const hidden = !phone && !position?.visible;
  const className = [
    styles.anchor,
    phone && styles.anchorDocked,
    hidden && styles.anchorHidden,
    !phone && position?.animate && styles.anchorAnimate,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={toolbarRef}
      className={className}
      data-rich-text-format-toolbar=""
      data-phone-toolbar={phone ? "" : undefined}
      data-theme="light"
      style={
        phone
          ? undefined
          : position
            ? { top: position.top, left: position.left }
            : { top: 0, left: 8 }
      }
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
          named={phone}
          onSetParagraph={onParagraph}
          onSetHeading={onHeading}
          popover={popover("heading")}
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
          popover={popover("color")}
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
          popover={popover("link")}
        />
      </div>
    </div>
  );
}
