import { useUnit } from "effector-react";
import { useCallback, useMemo } from "react";

import { type DeviceTuple } from "@/validation";

import { $mode } from "../models";

import { clearPropForMode, updateProp } from "./updateProp";

type QubixMode = "desktop" | "mobile";

type UseResponsiveTupleEditorParams<
  TSource extends Record<string, unknown>,
  TResolved extends Record<string, unknown>,
> = {
  source?: TSource;
  resolve: (source: TSource | undefined, mode: QubixMode) => TResolved;
  onChange: (patch: Partial<TSource>) => void;
  clearOnUndefined?: boolean;
};

export function resolveResponsiveTupleUpdate<T>(
  tuple: DeviceTuple<T> | undefined,
  value: T | null | undefined,
  qubixMode: QubixMode,
  options: { clearOnUndefined?: boolean } = {},
): DeviceTuple<T> | undefined {
  if (value === undefined) {
    return options.clearOnUndefined ? clearPropForMode(tuple, qubixMode) : tuple;
  }

  return updateProp(tuple, qubixMode, value);
}

export function useResponsiveTupleEditor<
  TSource extends Record<string, unknown>,
  TResolved extends Record<string, unknown>,
>({
  source,
  resolve,
  onChange,
  clearOnUndefined = false,
}: UseResponsiveTupleEditorParams<TSource, TResolved>) {
  const mode = useUnit($mode);
  const active = useMemo(() => resolve(source, mode), [source, mode, resolve]);

  const updateField = useCallback(
    <K extends keyof TResolved & keyof TSource>(
      field: K,
      value: TResolved[K] | null | undefined,
    ) => {
      const currentTuple = source?.[field];
      const tuple = currentTuple as DeviceTuple<TResolved[K]> | undefined;

      const nextTuple = resolveResponsiveTupleUpdate(tuple, value, mode, {
        clearOnUndefined,
      });

      onChange({ [field]: nextTuple } as Partial<TSource>);
    },
    [source, mode, onChange, clearOnUndefined],
  );

  return {
    active,
    updateField,
    qubixMode: mode,
  };
}
