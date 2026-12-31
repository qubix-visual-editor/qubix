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

const isCanvasLink = (element: Element) => Boolean(element.closest("a"));

const isCanvasButton = (element: Element) =>
  Boolean(element.closest('button, [role="button"], [role="tab"]'));

const restrictCanvasClick = (event: MouseEvent, target: Element) => {
  if (isCanvasLink(target) || !isCanvasButton(target)) {
    event.preventDefault();
    event.stopPropagation();
  }
};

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
    if (isCanvasLink(target)) {
      event.preventDefault();
      event.stopPropagation();
    }

    return;
  }

  restrictCanvasClick(event, target);

  if (event.type === "auxclick") {
    return;
  }

  const current = session.latest.current;

  if (current.phone) {
    if (event.type !== "click") return;

    if (current.selected !== id || current.selectedIds.length !== 1) {
      current.selectBlock(id, false);

      return;
    }
  } else {
    current.selectFromEvent(id, event, false);
    current.selectTab("edit");
  }

  if (event.metaKey || event.ctrlKey) {
    return;
  }

  // Desktop enters TipTap immediately. Phone selection is handled above.
  const prose = target.closest<HTMLElement>("[data-rich-text]");

  if (
    (event.type === "click" || event.type === "dblclick") &&
    prose &&
    locate(current.environment.pageConfig, id)?.block.type === "richText"
  ) {
    if (current.phone) current.collapse(true);

    const rect = current.phone && event.detail ? prose.getBoundingClientRect() : null;

    session.setRich({
      target: prose,
      tap: rect ? { x: event.clientX - rect.left, y: event.clientY - rect.top } : undefined,
    });

    return;
  }

  if (!current.phone && event.type !== "dblclick") {
    return;
  }

  const plain = target.closest<HTMLElement>("[data-editable-text]");

  if (plain?.dataset.editableText) {
    if (current.phone) current.collapse(true);

    startInlineEdit(plain, id, plain.dataset.editableText, session);
  }
};

export const hoverBlock = (event: PointerEvent, session: InlineEditSession) => {
  if (!(event.target instanceof Element) || event.target.closest("[data-qubix-embedded-ui]")) {
    return;
  }

  session.onHover(targetAt(event.target, session.scope)?.dataset.qubixNodeId);
};
