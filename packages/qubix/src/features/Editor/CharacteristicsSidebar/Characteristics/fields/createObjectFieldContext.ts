import { type QubixNode } from "@/validation";

import { applyNestedRecordPropWrite } from "../form/setPropWriteValue";
import { cloneEditorValue } from "../list/listFieldUtils";
import { type CharacteristicsContext, type ObjectField, type SetPropOptions } from "../types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function createObjectFieldContext(
  ctx: CharacteristicsContext,
  field: ObjectField,
): CharacteristicsContext {
  const currentValue = ctx.getProp(field.key, field.defaultValue, { responsive: false });
  const fallbackValue = isRecord(field.defaultValue) ? cloneEditorValue(field.defaultValue) : {};
  let currentObject = isRecord(currentValue) ? currentValue : fallbackValue;

  return {
    ...ctx,
    // Snapshot for memo equality (`getFieldBoundValue` reads `ctx.props`, not getProp/stateRef).
    props: currentObject,
    getProp: (key, defaultValue) => {
      const value = currentObject[String(key)];
      return value !== undefined ? value : defaultValue;
    },
    setProp: (key, value, options?: SetPropOptions) => {
      const nextObject = applyNestedRecordPropWrite(currentObject, String(key), value, options);
      currentObject = nextObject;
      ctx.setProp(field.key, nextObject, {
        defaultValue: field.defaultValue,
        responsive: false,
      });
    },
    changeFrame: (payload: QubixNode) => {
      ctx.changeFrame(payload);
    },
  };
}
