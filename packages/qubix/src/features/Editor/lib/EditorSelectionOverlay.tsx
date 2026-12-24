import { useStoreMap } from "effector-react";

import { useEditorSettings } from "@/shared/editorApiContext";

import { $pageBlockTree } from "../models";
import { canvasChromeStyles } from "../styles";

import { findBlockById } from "./pageConfigReducers/treeUtils";
import { useViewportInverseScale } from "./useViewportInverseScale";

type EditorSelectionOverlayProps = {
  variant?: "hover" | "selected" | "drop" | false;
  frameId?: string;
};

function SelectionLayerLabel({ frameId }: { frameId: string }) {
  const settings = useEditorSettings();
  const { inverseScale } = useViewportInverseScale();
  const block = useStoreMap({
    store: $pageBlockTree,
    keys: [frameId],
    fn: (tree, [id]) => findBlockById(tree, id)?.block ?? null,
  });

  if (!block) {
    return null;
  }

  const name = block.layerTitle || settings.layers.getName(block) || block.type;

  return (
    <div
      className={canvasChromeStyles.selectionLayerLabel}
      style={{
        transform: `translateY(-100%) scale(${inverseScale})`,
        transformOrigin: "left bottom",
      }}
    >
      <span className={canvasChromeStyles.selectionLayerLabelIcon}>
        {settings.layers.getIcon(block)}
      </span>
      <span className={canvasChromeStyles.selectionLayerLabelText}>{name}</span>
    </div>
  );
}

export function EditorSelectionOverlay({ variant = false, frameId }: EditorSelectionOverlayProps) {
  if (!variant) {
    return null;
  }

  const className =
    variant === "hover"
      ? canvasChromeStyles.selectionOverlayHover
      : variant === "drop"
        ? canvasChromeStyles.selectionOverlayDropTarget
        : canvasChromeStyles.selectionOverlaySelected;

  return (
    <div
      className={className}
      aria-hidden
      data-editor-selection-overlay
      style={{ pointerEvents: "none" }}
    >
      {variant === "selected" && frameId ? <SelectionLayerLabel frameId={frameId} /> : null}
    </div>
  );
}
