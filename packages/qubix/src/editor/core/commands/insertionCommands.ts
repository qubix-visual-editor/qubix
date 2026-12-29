import { changeCanvas, locate } from "../../../document/canvas";
import { insertTemplate as insertTemplateBlocks } from "../../../document/tree/insertTemplate";

import { insertNewBlock, pasteBlock } from "./blockMutations";
import { applyDrop, type Target } from "./drop";
import { sanitizeRichTextPage } from "./sanitizeRichTextBlock";

import type { CommandContext } from "./context";
import type { CatalogNode } from "../../../catalog/documentCatalog";
import type { EditorDragItem } from "../../../document/layerDnDTypes";
import type { QubixNode } from "../../../validation";
import type { Position, Result } from "../types";

export function createInsertionCommands<Node extends QubixNode>(context: CommandContext<Node>) {
  const { getConfig, failure, missing, closed, commit, publish, withFactory } = context;

  function resolvePosition({ after, modalId }: Position): Result<Position> {
    if (context.disposed) {
      return closed;
    }

    const page = getConfig();

    if (modalId !== undefined && !Object.hasOwn(page.modals, modalId)) {
      return missing(modalId);
    }

    if (after === undefined) {
      return { modalId };
    }

    const anchor = locate(page, after);

    if (!anchor || (modalId !== undefined && anchor.modalId !== modalId)) {
      return missing(after);
    }

    return { after, modalId: anchor.modalId };
  }

  function insert<Type extends Node["type"]>(
    type: Type,
    props?: Partial<CatalogNode<Node, Type>["props"]>,
    position?: Position,
  ): Result<CatalogNode<Node, Type>> {
    const target = resolvePosition(position ?? {});

    if ("error" in target) {
      return target;
    }

    const page = getConfig();

    if (!context.host.resolvedCatalog.some((item) => item.type === type)) {
      return failure("invalid", "Unknown block type: " + type);
    }

    const node = withFactory(() => context.host.createBlock(type, { props }));

    if ("error" in node) {
      return node;
    }

    if (locate(page, node.id)) {
      return failure("invalid", "Duplicate block ID: " + node.id);
    }

    const result = commit(insertNewBlock(page, target.modalId, node, target.after));

    if (result !== true) {
      return result;
    }

    return (locate(getConfig(), node.id)?.block ?? node) as CatalogNode<Node, Type>;
  }

  function paste(block: Node, position: Position = {}): Result<string> {
    const target = resolvePosition(position);

    if ("error" in target) {
      return target;
    }

    const { config, id } = pasteBlock(getConfig(), block, target.after, target.modalId);

    return publish(config, id);
  }

  function insertTemplate(
    template: { kind?: "page" | "section"; blocks: Node[] },
    position: Position | Target = {},
  ): Result {
    const anchor =
      "side" in position ? { modalId: position.modalId, after: position.id } : position;
    const target = resolvePosition(template.kind === "page" ? {} : anchor);

    if ("error" in target) {
      return target;
    }

    const next = changeCanvas(getConfig(), target.modalId, (canvas) =>
      insertTemplateBlocks(canvas, {
        ...template,
        selectedBlockId: target.after,
        side: "side" in position ? position.side : "after",
      }),
    );

    return commit(sanitizeRichTextPage(next));
  }

  function drop(item: EditorDragItem, target: Target): Result<string> {
    if (context.disposed) {
      return closed;
    }

    if (
      item.type === "component" &&
      !context.host.resolvedCatalog.some((entry) => entry.type === item.componentType)
    ) {
      return failure("invalid", "Unknown block type: " + item.componentType);
    }

    const result = withFactory(() =>
      applyDrop(getConfig(), item, target, (type) => context.host.createBlock(type)),
    );

    if (result && "error" in result) {
      return result;
    }

    return result
      ? publish(sanitizeRichTextPage(result.next), result.id)
      : failure("invalid", "Invalid drop target");
  }

  return { insert, paste, insertTemplate, drop };
}
