import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";

import { sanitizeRichTextHtml } from "../../integration/RichText/sanitizeRichTextHtml";
import { BASE_COLORS_PRESETS } from "../../shared/colorPresets";

import { getEditorSelectionClientRect, getRichTextMarks } from "./getRichTextMarks";
import { isRichTextChromeTarget } from "./richTextChrome";
import { richTextExtensions } from "./richTextExtensions";
import { RichTextFormatToolbar } from "./RichTextFormatToolbar";

import type { EmbeddedEnvironment } from "../provider/context";

export default function RichTextField({
  value,
  onChange,
  onExit,
  target,
  presets,
  environment,
}: {
  value: string;
  onChange: (html: string) => void;
  onExit: () => void;
  target: HTMLElement;
  presets?: readonly string[];
  environment: EmbeddedEnvironment;
}) {
  const onChangeRef = useRef(onChange);
  const onExitRef = useRef(onExit);
  const mount = useMemo(() => target.cloneNode(false) as HTMLElement, [target]);
  const variant = target.getAttribute("data-variant");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: richTextExtensions,
    content: sanitizeRichTextHtml(value),
    editorProps: {
      attributes: variant ? { "data-variant": variant } : {},
    },
    onUpdate: ({ editor: current }) => onChangeRef.current(sanitizeRichTextHtml(current.getHTML())),
    onBlur: ({ event }) => {
      if (isRichTextChromeTarget(event.relatedTarget)) {
        return;
      }

      onExitRef.current();
    },
  });
  const marks = useEditorState({
    editor,
    selector: ({ editor: current }) => (current ? getRichTextMarks(current) : null),
  });
  const getSelectionClientRect = useCallback(
    () => (editor ? getEditorSelectionClientRect(editor) : null),
    [editor],
  );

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
    if (mount && editor) editor.commands.focus("end");
  }, [editor, mount]);

  useEffect(() => {
    if (editor && !editor.isDestroyed && sanitizeRichTextHtml(editor.getHTML()) !== value)
      editor.commands.setContent(sanitizeRichTextHtml(value), { emitUpdate: false });
  }, [editor, value]);

  if (!editor) return null;

  const overlay = document.querySelector(
    `[data-qubix-embedded-ui="${CSS.escape(environment.scope)}"]`,
  );
  const colorPresets = presets ?? environment.colorPresets ?? BASE_COLORS_PRESETS;

  return (
    <>
      {createPortal(<EditorContent editor={editor} />, mount)}
      {overlay && marks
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
            overlay,
          )
        : null}
    </>
  );
}
