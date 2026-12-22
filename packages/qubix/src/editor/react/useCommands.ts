import { useBlockCommands } from "./useBlockCommands";
import { useModalCommands } from "./useModalCommands";
import { useSelectedBlock } from "./useSelectedBlock";

import type { Session } from "../api/useSession";

export function useCommands(session: Session) {
  const selectedBlock = useSelectedBlock(session);
  const blockCommands = useBlockCommands(session, selectedBlock);
  const modalCommands = useModalCommands(session);

  return {
    block: selectedBlock.block,
    parent: selectedBlock.parent,
    canMoveUp: selectedBlock.canMoveUp,
    canMoveDown: selectedBlock.canMoveDown,
    ...blockCommands,
    ...modalCommands,
  };
}

export type Commands = ReturnType<typeof useCommands>;
