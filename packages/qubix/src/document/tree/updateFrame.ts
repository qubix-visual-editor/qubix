import { type QubixNode, type QubixLayout, type PageConfig } from "@/validation";

import { findBlockById, updateBlockInTree } from "./treeUtils";

import type { AttrsPatch } from "@/validation/types";

export function mergePartialRecord<T extends Record<string, unknown>>(
  current: T | undefined,
  patch: Partial<T>,
): T {
  const merged = { ...(current ?? {}) } as T;

  for (const key of Object.keys(patch) as (keyof T)[]) {
    const value = patch[key];

    if (value === undefined) {
      delete merged[key];
    } else {
      merged[key] = value;
    }
  }

  return Object.keys(merged).length > 0 ? merged : ({} as T);
}

/**
 * Merges a partial frame patch into the existing block.
 * Omitted `props` / `layout` / `attrs` keys are left unchanged; `undefined` values remove keys.
 */
export function updateFrame(
  config: PageConfig,
  update: {
    id: string;
    type: string;
    children?: QubixNode[];
    props?: QubixNode["props"];
    layout?: Partial<QubixLayout>;
    styles?: QubixNode["styles"];
    attrs?: AttrsPatch;
    layerTitle?: string;
  },
): PageConfig {
  const location = findBlockById(config.blocks, update.id);

  if (!location) return config;

  const currentBlock = location.block;

  if (currentBlock.type !== update.type) return config;

  const hasProps = update.props != null && Object.keys(update.props).length > 0;
  const hasLayout = update.layout != null && Object.keys(update.layout).length > 0;
  const hasAttrs = Object.prototype.hasOwnProperty.call(update, "attrs");
  const nextAttrs = hasAttrs
    ? update.attrs && update.attrs.length > 0
      ? update.attrs
      : undefined
    : currentBlock.attrs;

  const updatedBlock = {
    ...currentBlock,
    ...(update.children !== undefined && { children: update.children }),
    ...(Object.hasOwn(update, "layerTitle") && { layerTitle: update.layerTitle }),
    ...(hasProps && {
      props: mergePartialRecord(
        currentBlock.props as Record<string, unknown>,
        update.props as Record<string, unknown>,
      ) as QubixNode["props"],
    }),
    ...(hasLayout && {
      layout: mergePartialRecord(currentBlock.layout, update.layout!),
    }),
    ...(hasAttrs && {
      attrs: nextAttrs,
    }),
  } as QubixNode;

  if (update.styles) {
    const styles = mergePartialRecord(currentBlock.styles, update.styles);

    if (Object.keys(styles).length) updatedBlock.styles = styles;
    else delete updatedBlock.styles;
  }

  return {
    ...config,
    blocks: updateBlockInTree(config.blocks, update.id, () => updatedBlock),
  };
}
