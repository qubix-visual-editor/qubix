import { deleteModal, renameModal as renameModalConfig } from "../../../document/canvas";
import { createModal as createModalConfig } from "../../../document/modals";

import type { CommandContext } from "./context";
import type { QubixNode } from "../../../validation";
import type { OperationId, Result } from "../types";

export function createModalCommands<Node extends QubixNode>(context: CommandContext<Node>) {
  const { getConfig, missing, closed, commit, publish } = context;

  function createModal(title?: string): Result<string> {
    if (context.disposed) {
      return closed;
    }

    const created = createModalConfig(getConfig(), title);

    return publish(created.config, created.modalId);
  }

  function renameModal(id: string, title: string, operationId?: OperationId): Result {
    if (context.disposed) {
      return closed;
    }

    if (!Object.hasOwn(getConfig().modals, id)) {
      return missing(id);
    }

    return commit(renameModalConfig(getConfig(), id, title), operationId);
  }

  function removeModal(id: string): Result {
    if (context.disposed) {
      return closed;
    }

    if (!Object.hasOwn(getConfig().modals, id)) {
      return missing(id);
    }

    return commit(deleteModal(getConfig(), id));
  }

  return { createModal, renameModal, removeModal };
}
