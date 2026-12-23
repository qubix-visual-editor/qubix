import { changeCanvas, locate } from "../../document/canvas";
import { updateNestedListField } from "../../document/listFieldUtils";
import { updateFrame } from "../../document/tree/updateFrame";
import { parseEditableTextPath } from "../../integration/editableTextPath";

import type { InlineEditSession } from "./useCanvasEditingListeners";
import type { QubixNode } from "../../validation";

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
