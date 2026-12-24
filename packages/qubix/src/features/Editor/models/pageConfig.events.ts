import { createEvent } from "effector";

import { type QubixNode } from "@/validation";

/**
 * Adds a new block created from `componentType`.
 *
 * @param payload.componentType Catalog type used to instantiate the block.
 * @param payload.position Where to insert. Omit to append at the root.
 * @param payload.position.rootLevelIndex Index in the root `blocks` array.
 *   Takes precedence over parent placement when set.
 * @param payload.position.parentBlockId Slot/group to insert into.
 * @param payload.position.childIndex Index among that parent's children.
 *   `0` is first, `children.length` is last. Omit to append inside the parent.
 */
export const frameAdded = createEvent<{
  componentType: string;
  position?: {
    parentBlockId?: string;
    childIndex?: number;
    rootLevelIndex?: number;
  };
}>();
export const frameMovedUp = createEvent<string>();
export const frameMovedDown = createEvent<string>();
export const frameMoved = createEvent<{
  blockId: string;
  position: {
    parentBlockId?: string;
    childIndex?: number;
    rootLevelIndex?: number;
  };
}>();
export const frameMovedToModalRequested = createEvent<{
  blockId: string;
  targetModalId: string;
}>();
export const frameMovedToPageRequested = createEvent<string>();
export const frameDeleted = createEvent<string>();
export const frameCopied = createEvent<string>();
export const frameDuplicated = createEvent<string>();
export const frameUngrouped = createEvent<string>();
export const framesGrouped = createEvent<string[]>();
export const frameVisibilityToggled = createEvent<string>();
export const framesPasted = createEvent<{
  block: QubixNode;
  insertAfterId?: string;
}>();
export const templateInserted = createEvent<{
  kind?: "section" | "page";
  blocks: QubixNode[];
  selectedBlockId?: string;
}>();
export const layerTitleChanged = createEvent<{
  id: string;
  title: string;
}>();

export const frameSelected = createEvent<string>();
export const frameSelectionToggled = createEvent<{ id: string; type: string }>();
export const frameHovered = createEvent<string>();
export const frameUnhovered = createEvent<void>();
export const selectNextBlock = createEvent<void>();
export const selectPreviousBlock = createEvent<void>();
export const selectParentBlock = createEvent<void>();
export const selectFirstChildBlock = createEvent<void>();
