import { createEvent } from "effector";

import { type QubixNode, type QubixLayout, type AttrsPatch } from "@/validation";

/**
 * Partial update applied to a block. `updateFrame` merges `props` / `layout` / `attrs`
 * into the existing node — omitted fields are left unchanged.
 */
export type FramePatch = {
  props?: QubixNode["props"];
  layout?: Partial<QubixLayout>;
  attrs?: AttrsPatch;
};

export const frameChanged = createEvent<
  FramePatch & {
    id: string;
    type: string;
  }
>();
