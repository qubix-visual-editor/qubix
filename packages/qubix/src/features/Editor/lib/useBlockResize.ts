import { useUnit } from "effector-react";
import { useCallback } from "react";

import { type QubixLayout } from "@/validation";

import { getLayoutForMode } from "../../../integration";
import { frameChanged } from "../models";
import { usePreviewDeviceMode } from "../PreviewArea/PreviewFlowCanvas/PreviewDeviceContext";

import { updateProp } from "./updateProp";

export function useBlockResize(blockId: string, type: string, layout: QubixLayout) {
  const changeFrame = useUnit(frameChanged);
  const qubixMode = usePreviewDeviceMode();
  const activeLayout = getLayoutForMode(layout, qubixMode);
  const currentMaxWidth = activeLayout?.maxWidth;
  const currentHeight = activeLayout?.height;

  const handleMaxWidthChange = useCallback(
    (width: number) => {
      const currentTuple = layout?.maxWidth as
        | [number | null]
        | [number | null, number | null]
        | undefined;
      const nextTuple = updateProp(currentTuple, qubixMode, width);

      changeFrame({
        id: blockId,
        type,
        layout: { maxWidth: [...nextTuple] },
      });
    },
    [blockId, type, layout?.maxWidth, qubixMode, changeFrame],
  );

  const handleHeightChange = useCallback(
    (height: number) => {
      const currentTuple = layout?.height as
        | [number | null]
        | [number | null, number | null]
        | undefined;
      const nextTuple = updateProp(currentTuple, qubixMode, height);

      changeFrame({
        id: blockId,
        type,
        layout: { height: [...nextTuple] },
      });
    },
    [blockId, type, layout?.height, qubixMode, changeFrame],
  );

  return {
    maxWidth: currentMaxWidth,
    height: currentHeight,
    alignment: activeLayout?.alignment,
    onMaxWidthChange: handleMaxWidthChange,
    onHeightChange: handleHeightChange,
  };
}
