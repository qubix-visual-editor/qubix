import { useUnit } from "effector-react";
import { useCallback, useMemo, useRef } from "react";

import { filterHiddenQubixNodes } from "../../../integration";
import { useKeyboardShortcuts } from "../lib/hooks/keyboard";
import { $mode, $pageBlockTree, $previewEnabled } from "../models";
import {
  RichTextEditingProvider,
  RichTextFormatToolbar,
  useRichTextEditing,
} from "../RichTextEditing";

import { EmptyDropZone } from "./EmptyDropZone";
import { PreviewFlowCanvas } from "./PreviewFlowCanvas";
import { PreviewCanvasDataProvider } from "./PreviewFlowCanvas/PreviewCanvasDataContext";
import { PreviewInteractionSurface } from "./PreviewInteractionSurface";
import { PreviewToolbar, PreviewToolbarAnchor } from "./PreviewToolbar";
import { usePreviewEditingInteractions } from "./usePreviewEditingInteractions";

import styles from "./styles.module.scss";

function PreviewRichTextKeyboard({ disabled }: { disabled: boolean }) {
  const richTextEditing = useRichTextEditing();

  const blurActiveRichText = useCallback(() => {
    if (!richTextEditing?.activeNodeId) {
      return false;
    }

    richTextEditing.blurActive();
    return true;
  }, [richTextEditing]);

  useKeyboardShortcuts({
    disabled,
    blurActiveRichText,
  });

  return null;
}

export function PreviewArea() {
  const previewEnabled = useUnit($previewEnabled);
  const pageBlockTree = useUnit($pageBlockTree);
  const mode = useUnit($mode);
  const previewAreaRef = useRef<HTMLElement>(null);
  const { handleRichTextCommit, handleClickOutside, handleContextMenu } =
    usePreviewEditingInteractions(previewAreaRef);

  const blocks = useMemo(
    () => (previewEnabled ? filterHiddenQubixNodes(pageBlockTree, mode) : pageBlockTree),
    [mode, pageBlockTree, previewEnabled],
  );

  return (
    <PreviewCanvasDataProvider blocks={blocks} previewEnabled={previewEnabled}>
      <RichTextEditingProvider onCommit={handleRichTextCommit}>
        <main
          tabIndex={0}
          ref={previewAreaRef}
          data-preview-area
          data-editor-mode={mode}
          className={styles.root}
          onClick={handleClickOutside}
          onContextMenu={handleContextMenu}
          {...(!previewEnabled ? { "data-editor-editing": true } : {})}
        >
          {previewEnabled ? (
            <PreviewInteractionSurface />
          ) : blocks.length > 0 ? (
            <PreviewFlowCanvas />
          ) : (
            <div className={styles.emptyLayout}>
              <PreviewToolbarAnchor>
                <PreviewToolbar />
              </PreviewToolbarAnchor>
              <EmptyDropZone />
            </div>
          )}
          {!previewEnabled ? <RichTextFormatToolbar /> : null}
          <PreviewRichTextKeyboard disabled={previewEnabled} />
        </main>
      </RichTextEditingProvider>
    </PreviewCanvasDataProvider>
  );
}
