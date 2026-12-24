import { useEffect, useRef, type RefObject } from "react";

import { useEditorRuntime } from "@/shared/editorApiContext";
import { type PageConfig, type QubixNode } from "@/validation";

import { parseAndValidateClipboardData, copyBlockToClipboard } from "./clipboardParser";
import { consumeKeyboardEvent, refocusEditorArea } from "./hooks/keyboard/utils/keyboardEventUtils";
import { isInputElement } from "./hooks/utils/domUtils";
import { useEditorAreaFocus } from "./hooks/utils/useEditorAreaFocus";

type UseBlockClipboardActionsProps = {
  selectedFrame: QubixNode | null;
  selectedFrameId: string | null;
  pasteFrames?: (params: { block: QubixNode; insertAfterId?: string }) => void;
  replaceConfig?: (config: PageConfig) => void;
  isActive?: boolean;
  // Optional ref for checking focus within a specific area
  areaRef?: RefObject<HTMLElement | null>;
  // When true, do not handle full page configs (for the layers panel)
  ignorePageConfig?: boolean;
};

export function useBlockClipboardActions({
  selectedFrame,
  selectedFrameId,
  pasteFrames,
  replaceConfig,
  isActive,
  areaRef,
  ignorePageConfig = false,
}: UseBlockClipboardActionsProps) {
  const { schemas } = useEditorRuntime();
  const selectedFrameRef = useRef(selectedFrame);
  const selectedFrameIdRef = useRef(selectedFrameId);
  const { checkIsActive } = useEditorAreaFocus({ isActive, areaRef });

  useEffect(() => {
    selectedFrameRef.current = selectedFrame;
  }, [selectedFrame]);

  useEffect(() => {
    selectedFrameIdRef.current = selectedFrameId;
  }, [selectedFrameId]);

  useEffect(() => {
    const handlePaste = async (event: ClipboardEvent) => {
      if (event.defaultPrevented) {
        return;
      }

      if (!checkIsActive()) {
        return;
      }

      const activeElement = document.activeElement;
      if (isInputElement(activeElement)) {
        return;
      }

      const clipboardText =
        event.clipboardData?.getData("text/plain") ||
        event.clipboardData?.getData("application/json") ||
        "";

      if (!clipboardText.trim()) {
        return;
      }

      try {
        const result = parseAndValidateClipboardData(clipboardText, schemas);

        if (!result) {
          return;
        }

        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();

        // Full page config
        if ("version" in result && "blocks" in result) {
          if (ignorePageConfig) {
            return;
          }
          if (replaceConfig) {
            return replaceConfig(result);
          }
          return;
        }

        const currentSelectedFrameId = selectedFrameIdRef.current;

        if (pasteFrames) {
          pasteFrames({
            block: result,
            insertAfterId: currentSelectedFrameId || undefined,
          });
        }
      } catch (error) {
        console.error("Failed to paste block:", error);
      }
    };

    const handleCopy = async (event: KeyboardEvent) => {
      if (event.defaultPrevented) {
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c") {
        if (!checkIsActive()) {
          return;
        }

        const activeElement = document.activeElement;
        if (isInputElement(activeElement)) {
          return;
        }

        const currentSelectedFrame = selectedFrameRef.current;

        if (!currentSelectedFrame) {
          return;
        }

        consumeKeyboardEvent(event);
        refocusEditorArea(areaRef?.current);

        try {
          await copyBlockToClipboard(currentSelectedFrame);
        } catch (error) {
          console.error("Failed to copy block:", error);
        }
      }
    };

    document.addEventListener("paste", handlePaste);
    document.addEventListener("keydown", handleCopy, true);

    return () => {
      document.removeEventListener("paste", handlePaste);
      document.removeEventListener("keydown", handleCopy, true);
    };
  }, [pasteFrames, replaceConfig, checkIsActive, ignorePageConfig, schemas, areaRef]);
}
