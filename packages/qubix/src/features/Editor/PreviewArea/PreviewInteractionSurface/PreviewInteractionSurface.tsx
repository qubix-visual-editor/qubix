import clsx from "clsx";
import { useUnit } from "effector-react";

import { $mode } from "../../models";
import { PreviewBlocksContent } from "../PreviewBlocksContent";
import { usePreviewCanvasData } from "../PreviewFlowCanvas/PreviewCanvasDataContext";
import { PreviewViewport } from "../PreviewFlowCanvas/PreviewDeviceContext";
import previewPageStyles from "../PreviewFlowCanvas/PreviewPageNode/styles.module.scss";
import { usePreviewWidth } from "../PreviewFlowCanvas/PreviewWidthContext";
import { getPreviewNodeWidthStyle } from "../PreviewFlowCanvas/previewWidthStyles";
import { PreviewToolbar, PreviewToolbarAnchor } from "../PreviewToolbar";

import surfaceStyles from "./styles.module.scss";

export function PreviewInteractionSurface() {
  const mode = useUnit($mode);
  const { blocks } = usePreviewCanvasData();
  const { previewWidths } = usePreviewWidth();
  const widthStyle = getPreviewNodeWidthStyle(previewWidths[mode]);

  return (
    <div className={surfaceStyles.root}>
      <div className={surfaceStyles.scrollArea}>
        <div className={surfaceStyles.canvasCenter}>
          <PreviewViewport
            mode={mode}
            className={clsx(previewPageStyles.canvasBase)}
            style={widthStyle}
          >
            {blocks.length > 0 ? <PreviewBlocksContent blocks={blocks} previewEnabled /> : null}
          </PreviewViewport>
        </div>
      </div>
      <PreviewToolbarAnchor>
        <PreviewToolbar />
      </PreviewToolbarAnchor>
    </div>
  );
}
