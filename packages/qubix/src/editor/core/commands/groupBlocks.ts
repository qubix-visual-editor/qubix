import { changeCanvas, locate } from "../../../document/canvas";
import { getBlockChildren } from "../../../document/isSlot";
import { updateParentSlotsInConfig } from "../../../document/tree/parentSlots";

import type { PageConfig, QubixNode } from "../../../validation";

function replaceSiblings(
  config: PageConfig,
  { modalId, parent }: NonNullable<ReturnType<typeof locate>>,
  blocks: QubixNode[],
) {
  return changeCanvas(config, modalId, (canvas) =>
    parent ? updateParentSlotsInConfig(canvas, parent.id, blocks) : { ...canvas, blocks },
  );
}

export function groupBlocks(
  config: PageConfig,
  ids: string[],
  createBox: (children: QubixNode[]) => QubixNode,
) {
  const selected = new Set(ids);

  if (selected.size < 2) return;

  const location = locate(config, ids[0]);

  if (!location) return;

  const children = location.siblings.filter((node) => selected.has(node.id));

  if (children.length !== selected.size) return;

  const box = createBox(children);
  const blocks = location.siblings.flatMap((node) => {
    if (node === children[0]) return [box];

    return selected.has(node.id) ? [] : [node];
  });

  return { config: replaceSiblings(config, location, blocks), id: box.id };
}

export function ungroupBlock(config: PageConfig, id: string | undefined) {
  const location = locate(config, id);

  if (location?.block.type !== "box") return;

  const children = getBlockChildren(location.block);
  const blocks = [...location.siblings];

  blocks.splice(location.index, 1, ...children);

  return {
    config: replaceSiblings(config, location, blocks),
    ids: children.map((child) => child.id),
  };
}
