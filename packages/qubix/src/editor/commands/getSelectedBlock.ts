import { activeCanvas, locate } from "../../document/canvas";

import type { Session } from "../api/useSession";

export function getSelectedBlock(session: Session) {
  const { environment, selected } = session;
  const { pageConfig, openedModalId } = environment;
  const location = locate(pageConfig, selected);

  return {
    location,
    block: location?.block,
    parent: location?.parent,
    canvas: activeCanvas(pageConfig, openedModalId),
    canMoveUp: !!location && location.index > 0,
    canMoveDown: !!location && location.index < location.siblings.length - 1,
  };
}

export type SelectedBlock = ReturnType<typeof getSelectedBlock>;

export function editingModalId(selectedBlock: SelectedBlock) {
  return selectedBlock.location?.modalId ?? selectedBlock.canvas.modalId;
}
