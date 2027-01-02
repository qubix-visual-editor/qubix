import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";

import { sanitizeRichTextHtml } from "../../integration/RichText/sanitizeRichTextHtml";
import { BASE_COLORS_PRESETS } from "../../shared/colorPresets";

import { getEditorSelectionClientRect, getRichTextMarks } from "./getRichTextMarks";
import { isRichTextChromeTarget } from "./richTextChrome";
import { createRichTextExtensions, richTextExtensions } from "./richTextExtensions";
import { RichTextFormatToolbar } from "./RichTextFormatToolbar";

import type { RichEdit } from "./useRichCanvasEdit";
import type { EmbeddedEnvironment } from "../provider/context";

type Props = {
  value: string;
  collaboration?: import("@tiptap/react").AnyExtension;
  onChange: (html: string) => void;
  onExit: () => void;
  edit: RichEdit;
  hasSelectionFrame: boolean;
  presets?: readonly string[];
  environment: EmbeddedEnvironment;
};

export default function RichTextField({
  value,
  collaboration,
  onChange,
  onExit,
  edit: { target, tap },
  hasSelectionFrame,
  presets,
  environment,
}: Props) {
  const onChangeRef = useRef(onChange);
  const onExitRef = useRef(onExit);
  const mount = useMemo(() => target.cloneNode(false) as HTMLElement, [target]);
  const variant = target.getAttribute("data-variant");
  const editor = useEditor(
    {
      immediatelyRender: false,
      extensions: collaboration
        ? [...createRichTextExtensions(true), collaboration]
        : richTextExtensions,
      content: collaboration ? undefined : sanitizeRichTextHtml(value),
      editorProps: {
        attributes: {
          ...(variant ? { "data-variant": variant } : {}),
          ...(collaboration ? { "data-shared-field": "" } : {}),
        } as Record<string, string>,
      },
      onUpdate: ({ editor: current }) =>
        !collaboration && onChangeRef.current(sanitizeRichTextHtml(current.getHTML())),
      onBlur: ({ event }) => {
        if (isRichTextChromeTarget(event.relatedTarget)) {
          return;
        }

        onExitRef.current();
      },
    },
    [collaboration],
  );
  const marks = useEditorState({
    editor,
    selector: ({ editor: current }) => (current ? getRichTextMarks(current) : null),
  });
  const getSelectionClientRect = useCallback(() => {
    const rect = editor && getEditorSelectionClientRect(editor);

    if (!rect || !collaboration) return rect;

    // Leave space for the remote name above the line without moving the lower edge.
    return new DOMRect(rect.x, rect.y - 22, rect.width, rect.height + 22);
  }, [editor, collaboration]);

  useLayoutEffect(() => {
    onChangeRef.current = onChange;
    onExitRef.current = onExit;
  }, [onChange, onExit]);

  useLayoutEffect(() => {
    const host = mount;

    host.removeAttribute("id");
    target.setAttribute("data-inline-source", "");
    target.after(host);

    return () => {
      target.removeAttribute("data-inline-source");
      host.remove();
    };
  }, [target, mount]);

  useEffect(() => {
    if (!editor || editor.isDestroyed) {
      return;
    }

    if (variant) {
      editor.view.dom.setAttribute("data-variant", variant);
    } else {
      editor.view.dom.removeAttribute("data-variant");
    }
  }, [editor, variant]);

  useEffect(() => {
    if (!editor) return;

    // Focus only after StrictMode has finished detaching and reattaching EditorContent.
    const frame = requestAnimationFrame(() => {
      if (editor.isDestroyed) return;

      if (!tap) {
        editor.commands.focus("end");

        return;
      }

      // Resolve the tap after TipTap mounts, even if the page scrolled while loading.
      const rect = mount.getBoundingClientRect();
      const hit = editor.view.posAtCoords({ left: rect.left + tap.x, top: rect.top + tap.y });

      editor.commands.focus(hit?.pos ?? "start", { scrollIntoView: false });
    });

    return () => cancelAnimationFrame(frame);
  }, [editor, mount, tap]);

  useEffect(() => {
    if (
      !collaboration &&
      editor &&
      !editor.isDestroyed &&
      sanitizeRichTextHtml(editor.getHTML()) !== value
    )
      editor.commands.setContent(sanitizeRichTextHtml(value), { emitUpdate: false });
  }, [editor, value, collaboration]);

  if (!editor) return null;

  const overlay = document.querySelector(
    `[data-qubix-embedded-ui="${CSS.escape(environment.scope)}"]`,
  );
  const toolbarHost = overlay?.querySelector("[data-panel][data-phone]") ?? overlay;
  const colorPresets = presets ?? environment.colorPresets ?? BASE_COLORS_PRESETS;

  return (
    <>
      {createPortal(
        <EditorContent
          editor={editor}
          data-has-selection-frame={hasSelectionFrame ? "" : undefined}
        />,
        mount,
      )}
      {toolbarHost && marks
        ? createPortal(
            <RichTextFormatToolbar
              marks={marks}
              presets={colorPresets}
              environment={environment}
              getSelectionClientRect={getSelectionClientRect}
              onBold={() => editor.chain().focus().toggleBold().run()}
              onItalic={() => editor.chain().focus().toggleItalic().run()}
              onUnderline={() => editor.chain().focus().toggleUnderline().run()}
              onBulletList={() => editor.chain().focus().toggleBulletList().run()}
              onOrderedList={() => editor.chain().focus().toggleOrderedList().run()}
              onParagraph={() => editor.chain().focus().setParagraph().run()}
              onHeading={(level) => editor.chain().focus().setHeading({ level }).run()}
              onColor={(color) => editor.chain().focus().setColor(color).run()}
              onUnsetColor={() => editor.chain().focus().unsetColor().run()}
              onLink={(href) =>
                editor.chain().focus().extendMarkRange("link").setLink({ href }).run()
              }
              onUnsetLink={() => editor.chain().focus().extendMarkRange("link").unsetLink().run()}
              onRestoreFocus={() => editor.commands.focus()}
            />,
            toolbarHost,
          )
        : null}
    </>
  );
}
