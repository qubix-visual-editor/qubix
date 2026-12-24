import { type QubixNode } from "@/validation";

import { getPropOptions } from "../fields/fieldPropHelpers";
import {
  type AnyListField,
  type CharacteristicsContext,
  type CharacteristicsFieldConfig,
  type ItemFieldConfig,
} from "../types";

import { getPropByPath } from "./propPath";
import { resolveResponsivePropValue } from "./responsiveProp";

export function sameTargetBlockIds(
  prev: string[] | undefined,
  next: string[] | undefined,
  blockId: string,
): boolean {
  return (prev ?? [blockId]).join(",") === (next ?? [blockId]).join(",");
}

export function areBlockCharacteristicsEqual(
  prev: { block: QubixNode; targetBlockIds?: string[] },
  next: { block: QubixNode; targetBlockIds?: string[] },
): boolean {
  return (
    prev.block === next.block &&
    sameTargetBlockIds(prev.targetBlockIds, next.targetBlockIds, prev.block.id)
  );
}

function isPropBoundField(
  field: CharacteristicsFieldConfig | ItemFieldConfig,
): field is CharacteristicsFieldConfig & { key: string | number } {
  return field.type !== "custom" || "key" in field;
}

/**
 * Reads the field value from `ctx.props` snapshot.
 * Must not use `ctx.getProp` — that may read a live `stateRef` and make
 * prev/next look identical during memo comparison after a prop write.
 */
export function getFieldBoundValue(
  ctx: CharacteristicsContext,
  field: CharacteristicsFieldConfig | ItemFieldConfig,
): unknown {
  if (!isPropBoundField(field)) {
    return undefined;
  }

  const defaultValue = "defaultValue" in field ? field.defaultValue : undefined;
  const key = String(field.key);
  const raw = getPropByPath(ctx.props as Record<string, unknown>, key, defaultValue);

  if (field.type === "list" || field.type === "object") {
    return resolveResponsivePropValue(raw, ctx.qubixMode, false);
  }

  const responsive = "responsive" in field ? getPropOptions(field)?.responsive : undefined;

  return resolveResponsivePropValue(raw, ctx.qubixMode, responsive);
}

function isFieldVisible(
  field: CharacteristicsFieldConfig | ItemFieldConfig,
  ctx: CharacteristicsContext,
): boolean {
  return !field.when || field.when(ctx);
}

export function areCharacteristicFieldPropsEqual(
  prev: {
    field: CharacteristicsFieldConfig | ItemFieldConfig;
    ctx: CharacteristicsContext;
  },
  next: {
    field: CharacteristicsFieldConfig | ItemFieldConfig;
    ctx: CharacteristicsContext;
  },
): boolean {
  if (prev.field !== next.field) return false;
  if (prev.ctx.qubixMode !== next.ctx.qubixMode) return false;
  if (isFieldVisible(prev.field, prev.ctx) !== isFieldVisible(next.field, next.ctx)) return false;

  if (!isPropBoundField(prev.field)) {
    return prev.ctx === next.ctx;
  }

  return getFieldBoundValue(prev.ctx, prev.field) === getFieldBoundValue(next.ctx, next.field);
}

export function areListFieldSectionPropsEqual(
  prev: {
    field: AnyListField;
    ctx: CharacteristicsContext;
  },
  next: {
    field: AnyListField;
    ctx: CharacteristicsContext;
  },
): boolean {
  if (prev.field !== next.field) return false;

  return getFieldBoundValue(prev.ctx, prev.field) === getFieldBoundValue(next.ctx, next.field);
}

export function areLayoutSectionPropsEqual(
  prev: { block: QubixNode; targetBlockIds?: string[] },
  next: { block: QubixNode; targetBlockIds?: string[] },
): boolean {
  return (
    prev.block.id === next.block.id &&
    prev.block.type === next.block.type &&
    prev.block.layout === next.block.layout &&
    prev.block.attrs === next.block.attrs &&
    sameTargetBlockIds(prev.targetBlockIds, next.targetBlockIds, prev.block.id)
  );
}
