import { useUnit } from "effector-react";
import { useCallback, useMemo, useRef } from "react";

import { type QubixNode } from "@/validation";

import { useFramePatch } from "../../../lib/useFramePatch";
import { frameChanged, $mode } from "../../../models";
import {
  type BlockProps,
  type QubixMode,
  type CharacteristicsContext,
  type SetPropOptions,
} from "../types";

import { createPropPatchByPath, getPropByPath } from "./propPath";
import { buildResponsivePropNextValue, resolveResponsivePropValue } from "./responsiveProp";
import { resolveSetPropWriteValue } from "./setPropWriteValue";

function resolveResponsive(
  props: Record<string, unknown>,
  key: string,
  defaultValue: unknown,
  qubixMode: QubixMode,
  responsive?: boolean,
): unknown {
  const raw = getPropByPath(props, key, defaultValue);
  return resolveResponsivePropValue(raw, qubixMode, responsive);
}

type CharacteristicsState = {
  block: QubixNode;
  props: BlockProps;
  qubixMode: QubixMode;
};

export function useBlockCharacteristics(
  block: QubixNode,
  targetBlockIds: string[] = [block.id],
): CharacteristicsContext {
  const patchFrame = useFramePatch(block, targetBlockIds);
  const changeFrame = useUnit(frameChanged);
  const mode = useUnit($mode);
  const qubixMode = mode;

  const props = block.props as BlockProps;

  const stateRef = useRef<CharacteristicsState>({ block, props, qubixMode });
  stateRef.current = { block, props, qubixMode };

  const getProp = useCallback(
    <K extends keyof BlockProps>(
      key: K,
      defaultValue?: BlockProps[K],
      options?: { responsive?: boolean },
    ) => {
      const { props: currentProps, qubixMode: currentMode } = stateRef.current;

      return resolveResponsive(
        currentProps as Record<string, unknown>,
        String(key),
        defaultValue,
        currentMode,
        options?.responsive,
      );
    },
    [],
  );

  const setProp = useCallback(
    <K extends keyof BlockProps>(key: K, value: unknown, options?: SetPropOptions) => {
      const { props: currentProps, qubixMode: currentMode } = stateRef.current;
      const stringKey = String(key);
      // Use stored value only — do not seed writes from the component default.
      const raw = getPropByPath(currentProps as Record<string, unknown>, stringKey, undefined);
      const writeValue = resolveSetPropWriteValue(value, options);
      const nextValue = buildResponsivePropNextValue(
        raw,
        currentMode,
        writeValue,
        options?.responsive,
      );
      const nextPropsPatch = createPropPatchByPath(
        currentProps as Record<string, unknown>,
        stringKey,
        nextValue,
      );

      patchFrame({ props: nextPropsPatch });
    },
    [patchFrame],
  );

  return useMemo(
    () => ({
      block,
      props,
      qubixMode,
      getProp,
      setProp,
      changeFrame,
    }),
    [block, props, qubixMode, getProp, setProp, changeFrame],
  );
}
