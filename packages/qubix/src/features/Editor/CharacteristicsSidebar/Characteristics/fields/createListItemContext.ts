import { field } from "@/schema/editorFields";
import { type QubixNode } from "@/validation";

import { applyNestedRecordPropWrite } from "../form/setPropWriteValue";
import { type BlockProps, type CharacteristicsContext, type SetPropOptions } from "../types";

export function createListItemContext<T>(
  ctx: CharacteristicsContext<T>,
  listKey: keyof BlockProps<T> | string,
  index: number,
): CharacteristicsContext<T> {
  const currentListValue = ctx.getProp(listKey, undefined, { responsive: false });
  let currentItems = Array.isArray(currentListValue) ? [...currentListValue] : [];
  let currentItem = field.infer<Record<string, unknown>>(currentItems[index]) ?? {};

  return {
    ...ctx,
    // Snapshot for memo equality (`getFieldBoundValue` reads `ctx.props`, not getProp/stateRef).
    props: currentItem as BlockProps<T>,
    getProp: (key, defaultValue) => {
      const value = currentItem[String(key)];
      return value !== undefined ? value : defaultValue;
    },
    setProp: (key, value, options?: SetPropOptions) => {
      if (index < 0 || index >= currentItems.length) return;

      const nextItem = applyNestedRecordPropWrite(currentItem, String(key), value, options);
      const nextList = [...currentItems];
      nextList[index] = nextItem;
      currentItems = nextList;
      currentItem = nextItem;
      ctx.setProp(listKey, nextList, { responsive: false });
    },
    changeFrame: (payload: QubixNode) => {
      ctx.changeFrame(payload);
    },
  };
}
