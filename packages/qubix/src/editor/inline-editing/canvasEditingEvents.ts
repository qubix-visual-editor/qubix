import { locate } from "../../document/canvas";
import { parseModalIdFromHref } from "../../integration/modalLinkHref";
import { targetAt } from "../canvas/selection";

import { startInlineEdit } from "./inlineTextEdit";

import type { InlineEditSession } from "./useCanvasEditingListeners";

const isEditorChrome = (element: Element) =>
  Boolean(
    element.closest(
      "[data-qubix-embedded-ui], [data-rich-text-format-toolbar], [data-rich-text-link-overlay]",
    ),
  );

const isModalLink = (element: Element) =>
  Boolean(parseModalIdFromHref(element.closest("a")?.getAttribute("href") ?? undefined));

export const pickBlock = (event: MouseEvent, session: InlineEditSession) => {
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

export const hoverBlock = (event: PointerEvent, session: InlineEditSession) => {
  if (!(event.target instanceof Element) || event.target.closest("[data-qubix-embedded-ui]")) {
    return;
  }

  session.onHover(targetAt(event.target, session.scope)?.dataset.qubixNodeId);
};

export const cancelInlineEdit = (event: KeyboardEvent, session: InlineEditSession) => {
  if (
    event.key !== "Escape" ||
    event.defaultPrevented ||
    !(event.target instanceof Element) ||
    !targetAt(event.target, session.scope)
  ) {
    return;
  }

  session.setRich(undefined);
  session.cleanup?.();
};
