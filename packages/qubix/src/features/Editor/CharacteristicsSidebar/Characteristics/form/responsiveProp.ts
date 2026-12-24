import { getValueForMode } from "@/integration";
import { isDeviceTuple, type DeviceTuple } from "@/validation";

import { clearPropForMode, updateProp } from "../../../lib/updateProp";
import { type QubixMode } from "../types";

function toTupleBase(raw: unknown): DeviceTuple<unknown> | undefined {
  if (raw == null) return undefined;
  return isDeviceTuple(raw) ? raw : [raw];
}

function isClearValue(value: unknown): boolean {
  return value === undefined || value === null;
}

export function resolveResponsivePropValue(
  raw: unknown,
  qubixMode: QubixMode,
  responsive?: boolean,
): unknown {
  const isResponsive = responsive ?? (raw != null && isDeviceTuple(raw));

  if (isResponsive) {
    const tuple = toTupleBase(raw);
    if (!tuple) return raw;
    return getValueForMode(tuple, qubixMode);
  }

  return raw;
}

export function buildResponsivePropNextValue(
  raw: unknown,
  qubixMode: QubixMode,
  value: unknown,
  responsive?: boolean,
): unknown {
  const isResponsive = responsive ?? isDeviceTuple(raw);

  if (!isResponsive) {
    return isClearValue(value) ? undefined : value;
  }

  const tupleBase = toTupleBase(raw);

  if (isClearValue(value)) {
    return clearPropForMode(tupleBase, qubixMode);
  }

  return updateProp(tupleBase, qubixMode, value);
}
