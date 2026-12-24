import { type EditorPageConfig } from "../../../models/editorPageConfig";
import { findBlockById, removeBlockFromTree } from "../treeUtils";

export function moveFrameToModal(
  config: EditorPageConfig,
  sourceModalId: string | null,
  targetModalId: string,
  blockId: string,
): EditorPageConfig {
  if (sourceModalId === targetModalId) {
    return config;
  }

  const targetModal = config.modals[targetModalId];

  if (!targetModal) {
    return config;
  }

  if (!sourceModalId) {
    const blockLocation = findBlockById(config.blocks, blockId);

    if (!blockLocation) {
      return config;
    }

    return {
      ...config,
      blocks: removeBlockFromTree(config.blocks, blockId),
      modals: {
        ...config.modals,
        [targetModalId]: {
          ...targetModal,
          blocks: [...targetModal.blocks, blockLocation.block],
        },
      },
    };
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
    modals: {
      ...config.modals,
      [sourceModalId]: {
        ...sourceModal,
        blocks: removeBlockFromTree(sourceModal.blocks, blockId),
      },
      [targetModalId]: {
        ...targetModal,
        blocks: [...targetModal.blocks, blockLocation.block],
      },
    },
  };
}
