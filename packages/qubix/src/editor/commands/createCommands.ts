import { createBlockClipboard } from "./createBlockClipboard";
import { createBlockMutations } from "./createBlockMutations";
import { createBlockNavigation } from "./createBlockNavigation";
import { createModalCommands } from "./createModalCommands";
import { getSelectedBlock } from "./getSelectedBlock";

import type { Session } from "../api/useSession";

export function createCommands(session: Session) {
  const selected = getSelectedBlock(session);

  return {
    block: selected.block,
    parent: selected.parent,
    canMoveUp: selected.canMoveUp,
    canMoveDown: selected.canMoveDown,
    ...createBlockMutations(session, selected),
    ...createBlockClipboard(session, selected),
    ...createBlockNavigation(session, selected),
    ...createModalCommands(session),
  };
}

export type Commands = ReturnType<typeof createCommands>;
