import { locate } from "../../document/canvas";
import { isToggleSelect } from "../core/selection/selection";

import type { EmbeddedEnvironment } from "../provider/context";

export function useBlockSelection(
  environment: EmbeddedEnvironment,
  requestCanvasReveal: () => void,
) {
  const openContainingModal = (id: string) => {
    const location = locate(environment.pageConfig, id);

    if (location?.modalId) {
      environment.openModal(location.modalId);
    }

    return location;
  };

  const selectBlock = (id: string, revealCanvas = true) => {
    openContainingModal(id);
    environment.select(id);

    if (revealCanvas) {
      requestCanvasReveal();
    }
  };

  const toggleBlock = (id: string, revealCanvas = true) => {
    const location = openContainingModal(id);

    if (!location) {
      return;
    }

    const mixed = environment.selectedIds.some(
      (selectedId) => locate(environment.pageConfig, selectedId)?.modalId !== location.modalId,
    );

    if (mixed || !environment.selectedIds.length) {
      environment.select(id);
    } else {
      environment.toggleSelect(id);
    }

    if (revealCanvas) {
      requestCanvasReveal();
    }
  };

  const selectFromEvent = (
    id: string,
    event?: { metaKey: boolean; ctrlKey: boolean },
    revealCanvas = true,
  ) => {
    if (event && isToggleSelect(event)) {
      toggleBlock(id, revealCanvas);

      return;
    }

    selectBlock(id, revealCanvas);
  };

  return {
    selectBlock,
    toggleBlock,
    selectFromEvent,
  };
}
