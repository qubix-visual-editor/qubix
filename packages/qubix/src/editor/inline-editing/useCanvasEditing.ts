import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";

import { changeCanvas, locate } from "../../document/canvas";
import { updateNestedListField } from "../../document/listFieldUtils";
import { updateFrame } from "../../document/tree/updateFrame";
import { parseEditableTextPath } from "../../integration/editableTextPath";
import { parseModalIdFromHref } from "../../integration/modalLinkHref";
import { targetAt, findTarget } from "../canvas/selection";

import type { QubixNode } from "../../validation";
import type { Session } from "../api/useSession";

type InlineEditSession = {
  latest: RefObject<Session>;
  scope: string;
  setRich: Dispatch<SetStateAction<HTMLElement | undefined>>;
  onHover: Dispatch<SetStateAction<string | undefined>>;
  getCleanup: () => (() => void) | undefined;
  setCleanup: (cleanup: (() => void) | undefined) => void;
};

export function textPatch(node: QubixNode, path: string, value: string) {
  const key = parseEditableTextPath(path);
  if (key.kind === "plain") return { [key.prop]: value };
  return updateNestedListField(node.props ?? {}, key.listPath, key.field, key.indices, value);
}

const startInlineEdit = (
  original: HTMLElement,
  id: string,
  path: string,
  session: InlineEditSession,
) => {
  session.getCleanup()?.();
  // Keep React in charge of the original text node while the browser owns the caret.
  const input = original.cloneNode(false) as HTMLElement;
  input.removeAttribute("id");
  input.textContent = original.textContent;
  input.contentEditable = "plaintext-only";
  input.dataset.inlineInput = "";
  original.after(input);
  original.setAttribute("data-inline-source", "");
  input.focus();
  window.getSelection()?.selectAllChildren(input);

  const write = () => {
    const { environment, commit } = session.latest.current;
    const source = locate(environment.pageConfig, id);
    if (!source) return;
    const props = textPatch(source.block, path, input.innerText);
    if (!props) return;
    commit(
      changeCanvas(environment.pageConfig, source.modalId, (canvas) =>
        updateFrame(canvas, { id, type: source.block.type, props }),
      ),
      true,
    );
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (
      !event.isComposing &&
      (event.key === "Escape" || (event.key === "Enter" && !event.shiftKey))
    ) {
      event.preventDefault();
      input.blur();
    }
  };

  const finish = () => {
    session.setCleanup(undefined);
    input.removeEventListener("blur", finish);
    input.remove();
    original.removeAttribute("data-inline-source");
    session.latest.current.finish();
  };

  session.setCleanup(finish);
  input.addEventListener("input", write);
  input.addEventListener("keydown", onKeyDown);
  input.addEventListener("blur", finish);
};

const isEditorChrome = (element: Element) =>
  Boolean(
    element.closest(
      "[data-qubix-embedded-ui], [data-rich-text-format-toolbar], [data-rich-text-link-overlay]",
    ),
  );

const isModalLink = (element: Element) =>
  Boolean(parseModalIdFromHref(element.closest("a")?.getAttribute("href") ?? undefined));

const pickBlock = (event: MouseEvent, session: InlineEditSession) => {
  const target = event.target;
  if (!(target instanceof Element) || isEditorChrome(target)) {
    return;
  }

  const node = targetAt(target, session.scope);
  const id = node?.dataset.qubixNodeId;
  if (!id) {
    return;
  }

  if (isModalLink(target)) {
    session.latest.current.select(undefined);
    return;
  }
  if (target.closest("[contenteditable]")) {
    if (target.closest("a")) {
      event.preventDefault();
      event.stopPropagation();
    }
    return;
  }

  event.preventDefault();
  event.stopPropagation();
  if (event.type === "auxclick") {
    return;
  }

  const current = session.latest.current;
  current.selectFromEvent(id, event);
  current.api.openTab("edit");
  if (event.metaKey || event.ctrlKey) {
    return;
  }

  // Inspector hides richText content, so a single click must open TipTap.
  const prose = target.closest<HTMLElement>("[data-rich-text]");
  if (
    (event.type === "click" || event.type === "dblclick") &&
    prose &&
    locate(current.environment.pageConfig, id)?.block.type === "richText"
  ) {
    session.setRich(prose);
    return;
  }

  if (event.type !== "dblclick") {
    return;
  }

  const plain = target.closest<HTMLElement>("[data-editable-text]");
  if (plain?.dataset.editableText) {
    startInlineEdit(plain, id, plain.dataset.editableText, session);
  }
};

const hoverBlock = (event: PointerEvent, session: InlineEditSession) => {
  if (!(event.target instanceof Element) || event.target.closest("[data-qubix-embedded-ui]")) {
    return;
  }
  session.onHover(targetAt(event.target, session.scope)?.dataset.qubixNodeId);
};

const cancelInlineEdit = (event: KeyboardEvent, session: InlineEditSession) => {
  if (
    event.key !== "Escape" ||
    event.defaultPrevented ||
    !(event.target instanceof Element) ||
    !targetAt(event.target, session.scope)
  ) {
    return;
  }
  session.setRich(undefined);
  session.getCleanup()?.();
};

export function useCanvasEditing(session: Session) {
  const {
    environment: { scope, setPreview, setEditing },
    selected,
    revision,
    tab,
    collapsed,
  } = session;
  const latest = useRef(session);
  const cleanupRef = useRef<(() => void) | undefined>(undefined);
  const [rich, setRich] = useState<HTMLElement>();
  const [hover, onHover] = useState<string>();

  useLayoutEffect(() => {
    latest.current = session;
  });

  useEffect(() => {
    if (!hover || selected === hover || session.selectedIds.includes(hover)) return;
    const target = findTarget(scope, hover);
    target?.setAttribute("data-qubix-hover", "");
    return () => target?.removeAttribute("data-qubix-hover");
  }, [hover, scope, selected, session.selectedIds]);

  useLayoutEffect(() => {
    setEditing(true);
    const canvas = document.querySelector<HTMLElement>(
      `[data-qubix-canvas="${CSS.escape(scope)}"]`,
    );
    canvas?.setAttribute("data-editor-editing", "");
    return () => {
      canvas?.removeAttribute("data-editor-editing");
      setEditing(false);
      setPreview(undefined);
    };
  }, [scope, setPreview, setEditing]);

  useEffect(() => {
    const editingSession: InlineEditSession = {
      latest,
      scope,
      setRich,
      onHover,
      getCleanup: () => cleanupRef.current,
      setCleanup: (cleanup) => {
        cleanupRef.current = cleanup;
      },
    };
    const onClick = (event: MouseEvent) => pickBlock(event, editingSession);
    const onHoverEvent = (event: PointerEvent) => hoverBlock(event, editingSession);
    const onKeyDown = (event: KeyboardEvent) => cancelInlineEdit(event, editingSession);

    window.addEventListener("click", onClick, true);
    window.addEventListener("auxclick", onClick, true);
    window.addEventListener("dblclick", onClick, true);
    window.addEventListener("pointerover", onHoverEvent);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cleanupRef.current?.();
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("auxclick", onClick, true);
      window.removeEventListener("dblclick", onClick, true);
      window.removeEventListener("pointerover", onHoverEvent);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [scope, revision]);

  const closeRich = () => {
    latest.current.finish();
    setRich(undefined);
  };
  const openedRevision = useRef(revision);

  useEffect(() => {
    if (!rich) {
      openedRevision.current = revision;
      return;
    }
    const nodeId = rich.closest<HTMLElement>("[data-qubix-node-id]")?.dataset.qubixNodeId;
    // Selection, tab, and history can settle in the same click that opens the
    // overlay. Close only when the edited block is no longer the active target.
    if (
      nodeId &&
      selected === nodeId &&
      tab === "edit" &&
      !collapsed &&
      revision === openedRevision.current
    ) {
      return;
    }
    closeRich();
  }, [selected, tab, collapsed, rich, revision]);

  return { hover, onHover, rich, closeRich };
}
