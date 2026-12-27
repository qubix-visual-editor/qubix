import { useCallback, useId, useMemo, useState } from "react";

import { useOpenedModal } from "./useOpenedModal";

import type { QubixDevice } from "../integration";
import type { PageConfig, PageConfigWithQubixNodes, QubixNode } from "../validation";

// Only an attached editor provides these operations. The page owns the DOM and modal state.
type CanvasEditing = {
  reveal: <Node extends QubixNode>(
    page: PageConfigWithQubixNodes<Node>,
  ) => PageConfigWithQubixNodes<Node>;
  clearModalSelection: (page: PageConfig) => void;
};

export function usePageCanvas<Node extends QubixNode>(
  config: PageConfigWithQubixNodes<Node>,
  initialMode: QubixDevice = "desktop",
) {
  const scope = useId();
  const [mode, setMode] = useState(initialMode);
  const [preview, setPreview] = useState<QubixDevice>();
  const [editing, setEditing] = useState<CanvasEditing>();
  const { openedModalId, openModal, closeModal: dismiss } = useOpenedModal(config);
  const page = useMemo(() => (editing ? editing.reveal(config) : config), [editing, config]);

  const closeModal = useCallback(() => {
    dismiss();
    editing?.clearModalSelection(config);
  }, [dismiss, editing, config]);

  const device = editing ? (preview ?? mode) : undefined;

  return {
    page,
    scope,
    setEditing,
    setPreview,
    device,
    params: {
      mode,
      onDeviceChange: setMode,
      openedModalId,
      openModal,
      closeModal,
      preview: editing ? preview : undefined,
      nodeScope: editing ? scope : undefined,
      canvasProps: editing
        ? {
            "data-qubix-canvas": scope,
            "data-editor-editing": "" as const,
            "data-preview-device": device,
          }
        : undefined,
    },
  };
}
