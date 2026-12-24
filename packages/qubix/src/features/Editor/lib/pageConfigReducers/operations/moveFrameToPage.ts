import { type EditorPageConfig } from "../../../models/editorPageConfig";
import { findBlockById, removeBlockFromTree } from "../treeUtils";

export function moveFrameToPage(
  config: EditorPageConfig,
  sourceModalId: string | null,
  blockId: string,
): EditorPageConfig {
  if (!sourceModalId) {
    return config;
  }

  const sourceModal = config.modals[sourceModalId];

  if (!sourceModal) {
    return config;
  }

  const blockLocation = findBlockById(sourceModal.blocks, blockId);

  if (!blockLocation) {
    return config;
  }

  return {
    ...config,
    blocks: [...config.blocks, blockLocation.block],
    modals: {
      ...config.modals,
      [sourceModalId]: {
        ...sourceModal,
        blocks: removeBlockFromTree(sourceModal.blocks, blockId),
      },
    },
  };
}
