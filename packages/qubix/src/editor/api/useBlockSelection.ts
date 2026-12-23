import { locate } from "../../document/canvas";
import { isToggleSelect } from "../core/selection/selection";

import type { EmbeddedEnvironment } from "../provider/context";

export function useBlockSelection(environment: EmbeddedEnvironment) {
  const reveal = (id: string) => {
    const location = locate(environment.pageConfig, id);

    if (location?.modalId) {
      environment.openModal(location.modalId);
    }

    return location;
  };

  const selectBlock = (id: string) => {
    reveal(id);
    environment.select(id);
  };

  const toggleBlock = (id: string) => {
    const location = reveal(id);

    if (!location) {
      return;
    }

    const mixed = environment.selectedIds.some(
      (selectedId) => locate(environment.pageConfig, selectedId)?.modalId !== location.modalId,
    );

    if (mixed || !environment.selectedIds.length) {
      environment.select(id);
      return;
    }

    environment.toggleSelect(id);
  };

  const selectFromEvent = (id: string, event?: { metaKey: boolean; ctrlKey: boolean }) => {
    if (event && isToggleSelect(event)) {
      toggleBlock(id);
      return;
    }

    selectBlock(id);
  };

  return {
    selectBlock,
    toggleBlock,
    selectFromEvent,
  };
}
