import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import clsx from "clsx";
import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type Ref,
  type RefObject,
} from "react";

import { getQubixRootProps } from "@/integration/qubixSurface";
import { sanitizeRichTextHtml } from "@/integration/RichText/sanitizeRichTextHtml";
import { resolveTypographyTextAlign } from "@/integration/typographyTextAlign";
import { useDevice, useQubixContext } from "@/integration/useQubix";
import { getValueForMode } from "@/integration/utils";

import { getRichTextMarks } from "./getRichTextMarks";
import { RICH_TEXT_CHROME_SELECTOR } from "./richTextChrome";
import {
  useRichTextEditing,
  type RichTextEditorHandle,
  type RichTextEditingContextValue,
} from "./richTextEditingContext";
import { richTextExtensions } from "./richTextExtensions";

import styles from "./EditableRichText.module.scss";

import type { RichTextComponentProps } from "@/integration/RichText/RichText";

function readBlockId(element: HTMLElement | null): string | null {
  return element?.closest("[data-qubix-node-id]")?.getAttribute("data-qubix-node-id") ?? null;
}

function getEditorSelectionClientRect(editor: Editor): DOMRect | null {
  if (editor.isDestroyed) {
    return null;
  }

  try {
    const { from, to } = editor.state.selection;
    const start = editor.view.coordsAtPos(from);
    const end = editor.view.coordsAtPos(to);
    const left = Math.min(start.left, end.left);
    const right = Math.max(start.right, end.right);
    const top = Math.min(start.top, end.top);
    const bottom = Math.max(start.bottom, end.bottom);

    return new DOMRect(left, top, Math.max(right - left, 0), Math.max(bottom - top, 0));
  } catch {
    return null;
  }
}

function createEditorHandle(editor: Editor): RichTextEditorHandle {
  return {
    toggleBold: () => {
      editor.chain().focus().toggleBold().run();
    },
    toggleItalic: () => {
      editor.chain().focus().toggleItalic().run();
    },
    toggleUnderline: () => {
      editor.chain().focus().toggleUnderline().run();
    },
    toggleBulletList: () => {
      editor.chain().focus().toggleBulletList().run();
    },
    toggleOrderedList: () => {
      editor.chain().focus().toggleOrderedList().run();
    },
    setParagraph: () => {
      editor.chain().focus().setParagraph().run();
    },
    setHeading: (level) => {
      editor.chain().focus().setHeading({ level }).run();
    },
    setLink: (href: string) => {
      const trimmed = href.trim();
      if (!trimmed) {
        editor.chain().focus().extendMarkRange("link").unsetLink().run();
        return;
      }
      editor.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run();
    },
    unsetLink: () => {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    },
    setColor: (color: string) => {
      const trimmed = color.trim();
      if (!trimmed) {
        editor.chain().focus().unsetColor().run();
        return;
      }
      editor.chain().focus().setColor(trimmed).run();
    },
    unsetColor: () => {
      editor.chain().focus().unsetColor().run();
    },
    getMarks: () => getRichTextMarks(editor),
    getSelectionClientRect: () => getEditorSelectionClientRect(editor),
    focus: () => {
      editor.commands.focus();
    },
    blur: () => {
      editor.commands.blur();
    },
  };
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

function stopFrameSelection(event: MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
}

type ActiveRichTextEditorProps = {
  content: string;
  resolvedVariant: string | undefined;
  rootRef: RefObject<HTMLDivElement | null>;
  onExit: () => void;
};

/**
 * Mounted only while a block is being edited. Creates TipTap on mount and
 * destroys it on unmount (lazy: ≤1 instance across the canvas).
 */
function ActiveRichTextEditor({
  content,
  resolvedVariant,
  rootRef,
  onExit,
}: ActiveRichTextEditorProps) {
  const { selectFrame } = useQubixContext();
  const richTextEditing = useRichTextEditing();
  const activeNodeIdRef = useRef<string | null>(null);
  const initialContentRef = useRef(content);
  const latestHtmlRef = useRef(content);
  const didExitRef = useRef(false);
  const richTextEditingRef = useRef<RichTextEditingContextValue | null>(null);
  const selectFrameRef = useRef(selectFrame);
  const onExitRef = useRef(onExit);
  const exitEditingRef = useRef<(html: string | null, notifyParent: boolean) => void>(() => {});

  const exitEditing = useCallback(
    (html: string | null, notifyParent: boolean) => {
      if (didExitRef.current) {
        return;
      }

      didExitRef.current = true;

      const nodeId = activeNodeIdRef.current ?? readBlockId(rootRef.current);
      const editing = richTextEditingRef.current;

      if (nodeId && editing) {
        if (html !== null && sanitizeRichTextHtml(html) !== initialContentRef.current) {
          editing.commitContent(nodeId, html);
        }
        editing.unregister(nodeId);
      }

      activeNodeIdRef.current = null;

      if (notifyParent) {
        onExitRef.current();
      }
    },
    [rootRef],
  );

  useEffect(() => {
    richTextEditingRef.current = richTextEditing;
    selectFrameRef.current = selectFrame;
    onExitRef.current = onExit;
    exitEditingRef.current = exitEditing;
  }, [richTextEditing, selectFrame, onExit, exitEditing]);

  const editor = useEditor({
    extensions: richTextExtensions,
    content,
    editable: true,
    immediatelyRender: false,
    autofocus: "end",
    editorProps: {
      attributes: {
        class: clsx(styles.prose, "nopan", "nodrag"),
        ...(resolvedVariant ? { "data-variant": resolvedVariant } : {}),
      },
      // Mirror plain-text inline editor: stop the frame click/select chain so
      // useFrameSelection does not refocus [data-preview-area] and steal caret.
      handleDOMEvents: {
        mousedown: (_view, event) => {
          event.stopPropagation();
          return false;
        },
        click: (_view, event) => {
          event.stopPropagation();
          return false;
        },
      },
    },
    onCreate: ({ editor: nextEditor }) => {
      const nodeId = readBlockId(rootRef.current);
      const editing = richTextEditingRef.current;

      if (!nodeId || !editing) {
        if (import.meta.env.DEV) {
          console.error(
            "EditableRichText requires RichTextEditingProvider and a parent [data-qubix-node-id].",
          );
        }
        return;
      }

      activeNodeIdRef.current = nodeId;
      latestHtmlRef.current = nextEditor.getHTML();
      editing.register(nodeId, createEditorHandle(nextEditor));
      selectFrameRef.current?.(nodeId);
    },
    onFocus: ({ editor: nextEditor }) => {
      const nodeId = readBlockId(rootRef.current);
      const editing = richTextEditingRef.current;

      if (!nodeId || !editing) {
        return;
      }

      activeNodeIdRef.current = nodeId;
      latestHtmlRef.current = nextEditor.getHTML();
      // Re-select if focus returned (e.g. after format toolbar).
      selectFrameRef.current?.(nodeId);
      if (editing.activeNodeId !== nodeId) {
        editing.register(nodeId, createEditorHandle(nextEditor));
      }
    },
    onBlur: ({ editor: nextEditor, event }) => {
      const relatedTarget = (event as FocusEvent | undefined)?.relatedTarget;
      if (relatedTarget instanceof Element && relatedTarget.closest(RICH_TEXT_CHROME_SELECTOR)) {
        return;
      }

      latestHtmlRef.current = nextEditor.getHTML();
      exitEditingRef.current(nextEditor.getHTML(), true);
    },
    onSelectionUpdate: ({ editor: nextEditor }) => {
      const nodeId = activeNodeIdRef.current;
      const editing = richTextEditingRef.current;

      if (!nodeId || !editing) {
        return;
      }

      editing.updateMarks(nodeId, getRichTextMarks(nextEditor));
    },
    onTransaction: ({ editor: nextEditor }) => {
      latestHtmlRef.current = nextEditor.getHTML();

      const nodeId = activeNodeIdRef.current;
      const editing = richTextEditingRef.current;

      if (!nodeId || !editing || !nextEditor.isFocused) {
        return;
      }

      editing.updateMarks(nodeId, getRichTextMarks(nextEditor));
    },
  });

  useEffect(() => {
    if (!editor) {
      return;
    }

    const dom = editor.view.dom;

    if (resolvedVariant) {
      dom.setAttribute("data-variant", resolvedVariant);
    } else {
      dom.removeAttribute("data-variant");
    }
  }, [editor, resolvedVariant]);

  useEffect(() => {
    if (!editor || editor.isFocused) {
      return;
    }

    if (editor.getHTML() === content) {
      return;
    }

    editor.commands.setContent(content, { emitUpdate: false });
    latestHtmlRef.current = content;
    initialContentRef.current = content;
  }, [content, editor]);

  useEffect(() => {
    return () => {
      // Unmount mid-edit (e.g. preview): commit without notifying parent —
      // parent already flipped isEditing, and Strict Mode remounts must not exit.
      // Skip if never focused/registered (Strict Mode unmount before autofocus).
      if (!activeNodeIdRef.current) {
        return;
      }
      exitEditingRef.current(latestHtmlRef.current, false);
    };
  }, []);

  return (
    <div
      className={styles.activeMount}
      onMouseDown={stopFrameSelection}
      onClick={stopFrameSelection}
    >
      <EditorContent editor={editor} />
    </div>
  );
}

/**
 * Editor-only TipTap RichText. Public / runtime surfaces must use
 * `RichText` from `@qubix-editor/editor/integration` (HTML only).
 *
 * TipTap is created lazily on enter-edit and destroyed on blur so the canvas
 * keeps at most one ProseMirror instance instead of one per richText block.
 */
export const EditableRichText = forwardRef<HTMLDivElement, RichTextComponentProps>(
  function EditableRichText(
    { content, color, textAlign, variant, layout, className, style, ...divProps },
    ref,
  ) {
    const device = useDevice();
    const { previewEnabled, selectFrame } = useQubixContext();
    const rootRef = useRef<HTMLDivElement | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    const colorValue = color ? getValueForMode(color, device) : undefined;
    const resolvedVariant = variant ? getValueForMode(variant, device) : undefined;
    const resolvedTextAlign = resolveTypographyTextAlign({ textAlign }, layout, device);
    const rootProps = getQubixRootProps(layout, { type: "richText" });
    const isEditable = !previewEnabled;
    const containerStyle = useMemo(
      () => (colorValue ? { color: colorValue } : undefined),
      [colorValue],
    );
    const html = typeof content === "string" ? content : "";

    // Adjust state during render when preview turns on (React-recommended pattern).
    if (!isEditable && isEditing) {
      setIsEditing(false);
    }

    const setRootRef = useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        assignRef(ref, node);
      },
      [ref],
    );

    const handleEnterEdit = useCallback(
      (event: MouseEvent) => {
        if (!isEditable || isEditing) {
          return;
        }

        // preventDefault suppresses the follow-up click that would hit
        // SelectableFrame → refocusEditorArea and steal TipTap focus.
        stopFrameSelection(event);

        const nodeId = readBlockId(rootRef.current);
        if (nodeId) {
          selectFrame?.(nodeId);
        }

        setIsEditing(true);
      },
      [isEditable, isEditing, selectFrame],
    );

    const handleExitEdit = useCallback(() => {
      setIsEditing(false);
    }, []);

    const showTipTap = isEditable && isEditing;

    return (
      <div
        ref={setRootRef}
        {...rootProps}
        {...divProps}
        className={clsx(styles.root, className)}
        style={{
          ...rootProps.style,
          ...style,
        }}
      >
        <div
          className={styles.container}
          data-text-align={resolvedTextAlign}
          style={containerStyle}
        >
          {showTipTap ? (
            <ActiveRichTextEditor
              content={html}
              resolvedVariant={resolvedVariant}
              rootRef={rootRef}
              onExit={handleExitEdit}
            />
          ) : (
            <div
              className={clsx(styles.prose, isEditable && ["nopan", "nodrag"])}
              data-rich-text
              {...(resolvedVariant ? { "data-variant": resolvedVariant } : {})}
              dangerouslySetInnerHTML={{ __html: html }}
              onMouseDown={isEditable ? handleEnterEdit : undefined}
            />
          )}
        </div>
      </div>
    );
  },
);

EditableRichText.displayName = "EditableRichText";
