import { Tooltip } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { Bold, Italic, List, ListOrdered, Underline } from "lucide-react";
import { useMemo } from "react";

import { useEditorChrome } from "../EditorChromeContext";
import { getEditorLeftChromeWidth, getEditorRightChromeWidth } from "../layoutConstants";
import { floatingChromeStyles } from "../styles";

import { preventRichTextToolbarBlur } from "./richTextChrome";
import { useRichTextEditing } from "./richTextEditingContext";
import { RichTextColorPopover } from "./RichTextColorPopover";
import { RichTextHeadingPopover } from "./RichTextHeadingPopover";
import { RichTextLinkPopover } from "./RichTextLinkPopover";
import {
  useRichTextFormatToolbarPosition,
  VIEWPORT_PADDING,
} from "./useRichTextFormatToolbarPosition";

import styles from "./RichTextFormatToolbar.module.scss";

type FormatAction = {
  key: "bold" | "italic" | "underline" | "bulletList" | "orderedList";
  label: string;
  Icon: typeof Bold;
  isActive: boolean;
  onToggle: () => void;
};

function FormatButton({ label, Icon, isActive, onToggle }: Omit<FormatAction, "key">) {
  return (
    <Tooltip delay={300}>
      <Tooltip.Trigger>
        <button
          type="button"
          className={clsx(
            floatingChromeStyles.iconButton,
            isActive
              ? floatingChromeStyles.iconButtonActive
              : floatingChromeStyles.iconButtonInactive,
          )}
          onClick={onToggle}
          aria-label={label}
          aria-pressed={isActive}
        >
          <Icon size={16} strokeWidth={2} aria-hidden />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Content>{label}</Tooltip.Content>
    </Tooltip>
  );
}

export function RichTextFormatToolbar() {
  const richTextEditing = useRichTextEditing();
  const { activeLeftPanel } = useEditorChrome();
  const leftChromeWidth = useMemo(
    () => getEditorLeftChromeWidth(activeLeftPanel),
    [activeLeftPanel],
  );
  const rightChromeWidth = getEditorRightChromeWidth();

  const activeNodeId = richTextEditing?.activeNodeId ?? null;
  const { toolbarRef, position } = useRichTextFormatToolbarPosition({
    active: Boolean(activeNodeId),
    getSelectionClientRect: richTextEditing?.getSelectionClientRect,
    leftChromeWidth,
    rightChromeWidth,
  });

  if (!activeNodeId || !richTextEditing) {
    return null;
  }

  const {
    marks,
    toggleBold,
    toggleItalic,
    toggleUnderline,
    toggleBulletList,
    toggleOrderedList,
    setParagraph,
    setHeading,
    setLink,
    unsetLink,
    setColor,
    unsetColor,
    focusActive,
  } = richTextEditing;

  const markActions: FormatAction[] = [
    {
      key: "bold",
      label: t("richText.format.bold"),
      Icon: Bold,
      isActive: marks.bold,
      onToggle: toggleBold,
    },
    {
      key: "italic",
      label: t("richText.format.italic"),
      Icon: Italic,
      isActive: marks.italic,
      onToggle: toggleItalic,
    },
    {
      key: "underline",
      label: t("richText.format.underline"),
      Icon: Underline,
      isActive: marks.underline,
      onToggle: toggleUnderline,
    },
  ];

  const listActions: FormatAction[] = [
    {
      key: "bulletList",
      label: t("richText.format.bulletList"),
      Icon: List,
      isActive: marks.bulletList,
      onToggle: toggleBulletList,
    },
    {
      key: "orderedList",
      label: t("richText.format.orderedList"),
      Icon: ListOrdered,
      isActive: marks.orderedList,
      onToggle: toggleOrderedList,
    },
  ];

  const openPanelsUpward = position?.openPanelsUpward ?? false;

  return (
    <div
      ref={toolbarRef}
      className={clsx(styles.anchor, !position?.visible && styles.anchorHidden)}
      data-editor-chrome
      data-rich-text-format-toolbar
      style={
        position
          ? { top: position.top, left: position.left }
          : { top: 0, left: leftChromeWidth + VIEWPORT_PADDING }
      }
      onMouseDown={(event) => {
        // Keep TipTap focus and block PreviewArea click-outside deselection.
        preventRichTextToolbarBlur(event);
        event.stopPropagation();
      }}
      onClick={(event) => {
        event.stopPropagation();
      }}
    >
      <div className={floatingChromeStyles.floatingToolbarWrapper}>
        <div className={floatingChromeStyles.floatingToolbar}>
          <RichTextHeadingPopover
            paragraph={marks.paragraph}
            headingLevel={marks.headingLevel}
            openUpward={openPanelsUpward}
            onSetParagraph={setParagraph}
            onSetHeading={setHeading}
            onRestoreFocus={focusActive}
          />
          <div className={floatingChromeStyles.floatingToolbarSeparator} aria-hidden />
          {markActions.map(({ key, ...action }) => (
            <FormatButton key={key} {...action} />
          ))}
          <RichTextColorPopover
            color={marks.color}
            openUpward={openPanelsUpward}
            onSetColor={setColor}
            onUnsetColor={unsetColor}
            onRestoreFocus={focusActive}
          />
          <div className={floatingChromeStyles.floatingToolbarSeparator} aria-hidden />
          {listActions.map(({ key, ...action }) => (
            <FormatButton key={key} {...action} />
          ))}
          <div className={floatingChromeStyles.floatingToolbarSeparator} aria-hidden />
          <RichTextLinkPopover
            isLinkActive={marks.link}
            linkHref={marks.linkHref}
            openUpward={openPanelsUpward}
            onSetLink={setLink}
            onUnsetLink={unsetLink}
            onRestoreFocus={focusActive}
          />
        </div>
      </div>
    </div>
  );
}
