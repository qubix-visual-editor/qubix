import { useUnit } from "effector-react";
import { type RefObject, useEffect } from "react";

import { parseEditableTextPath } from "@/integration/editableTextPath";
import { getPreviewDeviceFromElement } from "@/integration/qubixViewport";
import { type QubixNode } from "@/validation";

import { updateNestedListField } from "../CharacteristicsSidebar/Characteristics";
import { $mode, modeChanged, type Mode } from "../models";

import { findBlockById } from "./pageConfigReducers/treeUtils";
import { usePageBlockTreeGetter } from "./usePageBlockTreeGetter";

type ChangeFrame = (payload: QubixNode) => void;
type GetNodes = () => QubixNode[];
type EditableTextTarget = {
  block: QubixNode;
  prop: string;
};
type PropsRecord = Record<string, unknown>;

const EDITABLE_TEXT_SELECTOR = "[data-editable-text]";

type UsePlainTextInlineEditorMutationObserverParams<T extends HTMLElement> = {
  rootRef: RefObject<T | null>;
  enabled: boolean;
  changeFrame: ChangeFrame;
  selectFrame: (frameId: string) => void;
};

function isElementNode(node: Node): node is HTMLElement {
  return node.nodeType === Node.ELEMENT_NODE;
}

function normalizeEditableText(text: string): string {
  return text.trim();
}

function getElementText(element: HTMLElement): string {
  return element.innerText || element.textContent || "";
}

function resolveEditableTextTarget(
  element: HTMLElement,
  getNodes: GetNodes,
): EditableTextTarget | null {
  const blockElement = element.closest<HTMLElement>("[data-qubix-node-id]");
  const blockId = blockElement?.dataset.qubixNodeId;

  if (!blockId) {
    return null;
  }

  const block = findBlockById(getNodes(), blockId)?.block;

  if (!block) {
    return null;
  }

  const prop = element.dataset.editableText;

  if (!prop) {
    return null;
  }

  return { block, prop };
}

function resolvePreviewDeviceMode(element: HTMLElement): Mode | null {
  return getPreviewDeviceFromElement(element);
}

type SyncEditorMode = (element: HTMLElement) => void;

function createSyncEditorModeFromElement(
  getCurrentMode: () => Mode,
  changeMode: (mode: Mode) => void,
): SyncEditorMode {
  return (element: HTMLElement) => {
    const previewMode = resolvePreviewDeviceMode(element);

    if (!previewMode || getCurrentMode() === previewMode) {
      return;
    }

    changeMode(previewMode);
  };
}

function insertPlainText(root: HTMLElement, text: string): void {
  const selection = root.ownerDocument.getSelection();

  if (!selection || selection.rangeCount === 0) {
    root.textContent = `${root.textContent ?? ""}${text}`;
    return;
  }

  const range = selection.getRangeAt(0);

  if (!root.contains(range.commonAncestorContainer)) {
    root.textContent = `${root.textContent ?? ""}${text}`;
    return;
  }

  range.deleteContents();
  range.insertNode(root.ownerDocument.createTextNode(text));
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
}

function commitEditableText({
  target,
  element,
  initialText,
  changeFrame,
}: {
  target: EditableTextTarget | null;
  element: HTMLElement;
  initialText: string;
  changeFrame: ChangeFrame;
}): void {
  if (!target) {
    return;
  }

  const { block, prop } = target;
  const nextText = normalizeEditableText(getElementText(element));

  if (nextText === normalizeEditableText(initialText)) {
    return;
  }

  const parsedProp = parseEditableTextPath(prop);

  if (parsedProp.kind === "listField") {
    const blockProps = (block.props ?? {}) as PropsRecord;
    const nextProps = updateNestedListField(
      blockProps,
      parsedProp.listPath,
      parsedProp.field,
      parsedProp.indices,
      nextText,
    );

    if (nextProps) {
      changeFrame({
        id: block.id,
        type: block.type,
        props: nextProps,
      } as QubixNode);
    }

    return;
  }

  changeFrame({
    id: block.id,
    type: block.type,
    props: { [prop]: nextText },
  } as QubixNode);
}

function makeElementEditable({
  getTarget,
  element,
  changeFrame,
  selectFrame,
  syncEditorMode,
}: {
  getTarget: () => EditableTextTarget | null;
  element: HTMLElement;
  changeFrame: ChangeFrame;
  selectFrame: (frameId: string) => void;
  syncEditorMode: SyncEditorMode;
}): () => void {
  let initialText = getElementText(element);

  element.setAttribute("contenteditable", "plaintext-only");
  element.classList.add("nopan");

  const handleMouseDown = (event: MouseEvent) => {
    syncEditorMode(element);
    event.stopPropagation();
  };

  const handleClick = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleInput = (event: Event) => {
    event.stopPropagation();
  };

  const handleFocus = () => {
    initialText = getElementText(element);
    syncEditorMode(element);

    const target = getTarget();

    if (target) {
      selectFrame(target.block.id);
    }
  };

  const handlePaste = (event: ClipboardEvent) => {
    event.preventDefault();
    event.stopPropagation();
    insertPlainText(element, event.clipboardData?.getData("text/plain") ?? "");
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    event.stopPropagation();

    if (event.key === "Enter" && event.shiftKey) {
      event.preventDefault();
      insertPlainText(element, "\n");
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      commitEditableText({ target: getTarget(), element, initialText, changeFrame });
      element.blur();
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      element.textContent = initialText;
      element.blur();
    }
  };

  const handleBlur = () => {
    commitEditableText({ target: getTarget(), element, initialText, changeFrame });
  };

  element.addEventListener("mousedown", handleMouseDown);
  element.addEventListener("click", handleClick);
  element.addEventListener("input", handleInput);
  element.addEventListener("focus", handleFocus);
  element.addEventListener("paste", handlePaste);
  element.addEventListener("keydown", handleKeyDown);
  element.addEventListener("blur", handleBlur);

  return () => {
    element.removeEventListener("mousedown", handleMouseDown);
    element.removeEventListener("click", handleClick);
    element.removeEventListener("input", handleInput);
    element.removeEventListener("focus", handleFocus);
    element.removeEventListener("paste", handlePaste);
    element.removeEventListener("keydown", handleKeyDown);
    element.removeEventListener("blur", handleBlur);
    element.removeAttribute("contenteditable");
    element.classList.remove("nopan");
  };
}

export function usePlainTextInlineEditorMutationObserver<T extends HTMLElement>({
  rootRef,
  enabled,
  changeFrame,
  selectFrame,
}: UsePlainTextInlineEditorMutationObserverParams<T>): void {
  const { getNodes } = usePageBlockTreeGetter();
  const [mode, changeMode] = useUnit([$mode, modeChanged]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const root = rootRef.current;

    if (!root) {
      return;
    }

    const syncEditorMode = createSyncEditorModeFromElement(() => mode, changeMode);

    const cleanups = new Map<HTMLElement, () => void>();

    const makeEditableOnce = (element: HTMLElement) => {
      if (cleanups.has(element)) {
        return;
      }

      if (!element.closest("[data-qubix-node-id]") || !element.matches(EDITABLE_TEXT_SELECTOR)) {
        return;
      }

      cleanups.set(
        element,
        makeElementEditable({
          getTarget: () => resolveEditableTextTarget(element, getNodes),
          element,
          changeFrame,
          selectFrame,
          syncEditorMode,
        }),
      );
    };

    const scanElement = (element: HTMLElement) => {
      makeEditableOnce(element);

      element.querySelectorAll<HTMLElement>(EDITABLE_TEXT_SELECTOR).forEach(makeEditableOnce);
    };

    const cleanupElement = (element: HTMLElement) => {
      cleanups.get(element)?.();
      cleanups.delete(element);
    };

    const cleanupElementTree = (element: HTMLElement) => {
      cleanupElement(element);

      element.querySelectorAll<HTMLElement>(EDITABLE_TEXT_SELECTOR).forEach(cleanupElement);
    };

    scanElement(root);

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (isElementNode(node)) {
            scanElement(node);
          }
        });
        mutation.removedNodes.forEach((node) => {
          if (isElementNode(node)) {
            cleanupElementTree(node);
          }
        });
      });
    });

    observer.observe(root, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      cleanups.forEach((cleanup) => cleanup());
      cleanups.clear();
    };
  }, [changeFrame, changeMode, enabled, getNodes, mode, rootRef, selectFrame]);
}
