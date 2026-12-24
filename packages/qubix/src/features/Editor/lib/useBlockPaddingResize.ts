import { useUnit } from "effector-react";
import { useCallback } from "react";

import { getLayoutForMode } from "@/integration";
import { type QubixLayout } from "@/validation";

import { frameChanged } from "../models";
import { usePreviewDeviceMode } from "../PreviewArea/PreviewFlowCanvas/PreviewDeviceContext";

import {
  formatPaddingPixels,
  parsePaddingValue,
  type PaddingChange,
  type PaddingField,
} from "./paddingValue";
import { updateProp } from "./updateProp";

export type { PaddingChange, PaddingField } from "./paddingValue";

type PaddingTuple = [string] | [string, string] | undefined;

export function useBlockPaddingResize(blockId: string, type: string, layout: QubixLayout) {
  const changeFrame = useUnit(frameChanged);
  const qubixMode = usePreviewDeviceMode();
  const activeLayout = getLayoutForMode(layout, qubixMode);

  const paddingTop = layout?.paddingTop as PaddingTuple;
  const paddingBottom = layout?.paddingBottom as PaddingTuple;
  const paddingLeft = layout?.paddingLeft as PaddingTuple;
  const paddingRight = layout?.paddingRight as PaddingTuple;

  const handlePaddingChange = useCallback(
    (changes: PaddingChange) => {
      const paddingTuples: Record<PaddingField, PaddingTuple> = {
        paddingTop,
        paddingBottom,
        paddingLeft,
        paddingRight,
      };
      const layoutPatch: Partial<QubixLayout> = {};

      for (const [field, value] of Object.entries(changes) as [PaddingField, string][]) {
        const currentTuple = paddingTuples[field];
        const numeric = parsePaddingValue(value);
        layoutPatch[field] = [...updateProp(currentTuple, qubixMode, formatPaddingPixels(numeric))];
      }

      changeFrame({
        id: blockId,
        type,
        layout: layoutPatch,
      });
    },
    [blockId, type, paddingTop, paddingBottom, paddingLeft, paddingRight, qubixMode, changeFrame],
  );

  return {
    padding: {
      paddingTop: activeLayout?.paddingTop,
      paddingBottom: activeLayout?.paddingBottom,
      paddingLeft: activeLayout?.paddingLeft,
      paddingRight: activeLayout?.paddingRight,
    },
    onPaddingChange: handlePaddingChange,
  };
}
