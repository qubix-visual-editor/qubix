import { t } from "@qubix-editor/locale";
import { useState } from "react";

import { activeCanvas } from "../../document/canvas";
import { isBlockSlot } from "../../document/isSlot";
import { blockLabel } from "../catalog/phoneLabel";
import { blockName } from "../core/commands/blockName";
import { prepareDrop, type Target } from "../core/commands/dropPosition";
import { useEditorSession } from "../provider/editorSession";

import type { LayerDragItem } from "../../document/layerDnDTypes";
import type { QubixNode } from "../../validation";

function destinations(nodes: QubixNode[], modalId?: string) {
  const choices: { target: Target; node?: QubixNode; depth: number }[] = [
    { target: { modalId, side: "inside", tree: true }, depth: 0 },
  ];
  function visit(node: QubixNode, depth: number) {
    const add = (side: Target["side"]) =>
      choices.push({ target: { modalId, id: node.id, side, tree: true }, node, depth });
    add("before");
    if (isBlockSlot(node)) {
      add("inside");
      node.children?.forEach((child) => visit(child, depth + 1));
    }
    add("after");
  }
  nodes.forEach((node) => visit(node, 0));
  return choices;
}

export function useDestination(moving?: LayerDragItem) {
  const { environment, selected, phone } = useEditorSession();
  const { pageConfig, openedModalId } = environment;
  const { blocks, modalId, title } = activeCanvas(pageConfig, openedModalId);
  const [choice, choose] = useState<Target>();
  const list = destinations(phone ? blocks : [], modalId).filter(
    ({ target }) => !moving || prepareDrop(pageConfig, moving, target),
  );
  const current =
    list.find(
      ({ target }) =>
        choice &&
        choice.modalId === modalId &&
        choice.id === target.id &&
        choice.side === target.side,
    ) ??
    list.find(
      ({ node, target }) =>
        node?.id === selected && target.side === (node && isBlockSlot(node) ? "inside" : "after"),
    ) ??
    list[0];
  function format({ node, target }: (typeof list)[number]) {
    if (!node) return t("phone.end") + " · " + (title ?? t("embedded.page"));
    const name = blockName(environment, node);
    return (
      t(`phone.${target.side}`) + " · " + (node.layerTitle ? name : blockLabel(node.type, name))
    );
  }

  return {
    target: current?.target,
    label: current && (current.node || title) ? format(current) : t("phone.endPage"),
    options: list.map((item) => "· ".repeat(item.depth) + format(item)),
    index: list.indexOf(current),
    select: (index: number) => choose(list[index].target),
  };
}
