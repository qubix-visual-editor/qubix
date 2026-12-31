import { locate } from "../../document/canvas";
import { updateNestedListField } from "../../document/listFieldUtils";
import { parseEditableTextPath } from "../../integration/editableTextPath";
import { liveEditGroup } from "../react/liveEditGroup";

import type { InlineEditSession } from "./useCanvasEditingListeners";
import type { QubixNode } from "../../validation";

export function readTextTemplate(block: QubixNode | undefined, path: string) {
  if (!block?.props) return;

  const key = parseEditableTextPath(path);

  let source: Record<string, unknown> = block.props;

  if (key.kind === "listField") {
    for (const [level, name] of key.listPath.entries()) {
      const list = source[name];

      if (!Array.isArray(list)) return;

      const item = list[key.indices[level]];

      if (!item || typeof item !== "object") return;

      source = item;
    }
  }

  const field = key.kind === "plain" ? key.prop : key.field;
  const text = source[field];

  if (typeof text === "string" && text.includes("{{")) return text;
}

export function textPatch(node: QubixNode, path: string, value: string) {
  const key = parseEditableTextPath(path);

  if (key.kind === "plain") return { [key.prop]: value };

  return updateNestedListField(node.props ?? {}, key.listPath, key.field, key.indices, value);
}

export const startInlineEdit = (
  original: HTMLElement,
  id: string,
  path: string,
  session: InlineEditSession,
) => {
  session.cleanup?.();

  // Keep React in charge of the original text node while the browser owns the caret.
  const input = original.cloneNode(false) as HTMLElement;

  input.removeAttribute("id");

  const block = locate(session.latest.current.environment.pageConfig, id)?.block;

  input.textContent = readTextTemplate(block, path) ?? original.textContent;

  input.contentEditable = "plaintext-only";
  input.dataset.inlineInput = "";
  original.after(input);
  original.setAttribute("data-inline-source", "");
  input.focus();
  window.getSelection()?.selectAllChildren(input);

  const write = () => {
    const { core } = session.latest.current.api;
    const source = locate(core.getConfig(), id);

    if (!source) return;

    const props = textPatch(source.block, path, input.innerText);

    if (!props) return;

    core.update(id, props, liveEditGroup());
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!event.isComposing && event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      input.blur();
    }
  };

  const finish = () => {
    session.cleanup = undefined;
    input.removeEventListener("blur", finish);
    input.remove();
    original.removeAttribute("data-inline-source");
    session.latest.current.finish();
  };

  session.cleanup = finish;
  input.addEventListener("input", write);
  input.addEventListener("keydown", onKeyDown);
  input.addEventListener("blur", finish);
};
