import { getBlockChildren } from "../../../document/isSlot";
import { sanitizeRichTextHtml } from "../../../integration/RichText/sanitizeRichTextHtml";

import type { PageConfig, QubixNode } from "../../../validation";

export function sanitizeRichTextBlock(block: QubixNode): QubixNode {
  let next = block;

  if (block.type === "richText") {
    const content = (block.props as { content?: unknown } | undefined)?.content;
    if (typeof content === "string" && typeof DOMParser !== "undefined") {
      const sanitized = sanitizeRichTextHtml(content);
      if (sanitized !== content) {
        next = { ...block, props: { ...block.props, content: sanitized } };
      }
    }
  }

  const children = getBlockChildren(next);
  if (!children.length) {
    return next;
  }

  const sanitizedChildren = children.map(sanitizeRichTextBlock);
  if (sanitizedChildren.every((child, index) => child === children[index])) {
    return next;
  }

  return { ...next, children: sanitizedChildren };
}

export function sanitizeRichTextPage(config: PageConfig): PageConfig {
  const blocks = config.blocks.map(sanitizeRichTextBlock);
  const blocksChanged = blocks.some((block, index) => block !== config.blocks[index]);
  const modalEntries = Object.entries(config.modals ?? {});
  let modalsChanged = false;
  const modals = Object.fromEntries(
    modalEntries.map(([id, modal]) => {
      const nextBlocks = modal.blocks.map(sanitizeRichTextBlock);
      if (nextBlocks.some((block, index) => block !== modal.blocks[index])) {
        modalsChanged = true;
        return [id, { ...modal, blocks: nextBlocks }];
      }
      return [id, modal];
    }),
  );

  if (!blocksChanged && !modalsChanged) {
    return config;
  }

  return {
    ...config,
    blocks: blocksChanged ? blocks : config.blocks,
    modals: modalsChanged ? modals : config.modals,
  };
}
