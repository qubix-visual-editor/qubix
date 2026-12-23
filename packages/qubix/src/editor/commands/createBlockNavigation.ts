import { firstChildId, neighborBlockId } from "../core/selection/selection";

import type { SelectedBlock } from "./getSelectedBlock";
import type { Session } from "../api/useSession";

export function createBlockNavigation(session: Session, selectedBlock: SelectedBlock) {
  const { environment, selected, selectBlock } = session;
  const { block, parent } = selectedBlock;

  const selectNeighbor = (delta: 1 | -1) => {
    const id = neighborBlockId(environment.pageConfig, environment.openedModalId, selected, delta);

    if (id) {
      selectBlock(id);
    }
  };

  const selectParent = () => {
    if (parent) {
      selectBlock(parent.id);
    }
  };

  const selectFirstChild = () => {
    const id = firstChildId(block);

    if (id) {
      selectBlock(id);
    }
  };

  return {
    selectNeighbor,
    selectParent,
    selectFirstChild,
    edit: () => session.api.openTab("edit"),
  };
}
