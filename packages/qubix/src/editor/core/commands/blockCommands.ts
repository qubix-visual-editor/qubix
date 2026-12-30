import { locate } from "../../../document/canvas";
import { isBlockSlot } from "../../../document/isSlot";
import { toggleHidden } from "../../../document/visibility";

import {
  duplicateBlocks,
  renameBlock,
  type SelectionPatch,
  moveSelectedBlocks,
  patchBlocks,
  removeBlocks,
} from "./blockMutations";
import { groupBlocks, ungroupBlock } from "./groupBlocks";

import type { CommandContext } from "./context";
import type { PageConfig, QubixNode } from "../../../validation";
import type { CoreHost, EditorPatch, OperationId, Result } from "../types";

function validateChildReplacement(page: PageConfig, parent: QubixNode, children: QubixNode[]) {
  if (!Array.isArray(children)) {
    return "Expected an array of children";
  }

  if (!children.length) {
    return;
  }

  // IDs in the outgoing subtree are available for reuse.
  const ids = new Set<string>();

  function collectRetainedIds(blocks: QubixNode[]) {
    for (const block of blocks) {
      ids.add(block.id);

      if (block !== parent && block.children) {
        collectRetainedIds(block.children);
      }
    }
  }

  collectRetainedIds(page.blocks);

  for (const modal of Object.values(page.modals)) {
    collectRetainedIds(modal.blocks);
  }

  // Check structure before sanitizing. Catalog validation still runs at commit.
  function validateIncomingChildren(blocks: QubixNode[]): string | undefined {
    for (const block of blocks) {
      if (typeof block?.id !== "string") {
        return "Expected a child block with an ID";
      }

      if (ids.has(block.id)) {
        return "Duplicate block ID: " + block.id;
      }

      ids.add(block.id);

      if (block.children !== undefined) {
        if (!Array.isArray(block.children)) {
          return "Expected an array of children";
        }

        const error = validateIncomingChildren(block.children);

        if (error) {
          return error;
        }
      }
    }
  }

  return validateIncomingChildren(children);
}

export function createBlockCommands<Node extends QubixNode>(context: CommandContext<Node>) {
  const { getConfig, failure, missing, closed, commit, publish, runInBatch, withFactory } = context;

  function checkIds(ids: string[]) {
    if (context.disposed) {
      return closed;
    }

    if (!ids.length || new Set(ids).size !== ids.length) {
      return failure("invalid", "Expected distinct block IDs");
    }

    const page = getConfig();

    for (const id of ids) {
      if (!locate(page, id)) {
        return missing(id);
      }
    }
  }

  function patchMany(ids: string[], changes: SelectionPatch, operationId?: OperationId): Result {
    const error = checkIds(ids);

    if (error) {
      return error;
    }

    if (ids.length === 1 && typeof changes !== "function") {
      return patch(ids[0], changes, operationId);
    }

    function applyPatches(): Result {
      for (const id of ids) {
        const target = locate(getConfig(), id);

        if (!target) {
          return missing(id);
        }

        const blockChanges = typeof changes === "function" ? changes(target.block) : changes;
        const result = patch(id, blockChanges, operationId);

        if (result !== true) {
          return result;
        }
      }

      return true;
    }

    return runInBatch(applyPatches, operationId);
  }

  function patch(id: string, changes: EditorPatch, operationId?: OperationId): Result {
    if (context.disposed) {
      return closed;
    }

    const page = getConfig();
    const target = locate(page, id);

    if (!target) {
      return missing(id);
    }

    if (changes.children !== undefined) {
      if (!isBlockSlot(target.block) && !context.host.slotTitles?.has(target.block.type)) {
        return failure("invalid", "Block is not a container: " + id);
      }

      const error = validateChildReplacement(page, target.block, changes.children);

      if (error) {
        return failure("invalid", error);
      }
    }

    return commit(patchBlocks(page, [id], changes), operationId);
  }

  function update(id: string, props: Partial<Node["props"]>, operationId?: OperationId): Result {
    return patch(id, { props }, operationId);
  }

  function duplicateMany(ids: string[]): Result<string[]> {
    const error = checkIds(ids);

    if (error) {
      return error;
    }

    const { config, copies } = duplicateBlocks(getConfig(), ids);

    return publish(config, copies);
  }

  function duplicate(id: string): Result<Node> {
    const copies = duplicateMany([id]);

    if (!Array.isArray(copies)) {
      return copies;
    }

    const copy = locate(getConfig(), copies[0]);

    return copy ? (copy.block as Node) : failure("invalid", "Cannot duplicate block: " + id);
  }

  function removeMany(ids: string[]): Result {
    return checkIds(ids) ?? commit(removeBlocks(getConfig(), ids));
  }

  function moveMany(ids: string[], direction: 1 | -1): Result {
    if (direction !== 1 && direction !== -1) {
      return failure("invalid", "Expected -1 or 1");
    }

    return checkIds(ids) ?? commit(moveSelectedBlocks(getConfig(), ids, direction));
  }

  function rename(id: string, title: string): Result {
    const error = checkIds([id]);

    if (error) {
      return error;
    }

    return commit(renameBlock(getConfig(), context.host as CoreHost<QubixNode>, id, title));
  }

  function group(ids: string[]): Result<string> {
    const error = checkIds(ids);

    if (error) {
      return error;
    }

    if (!context.host.resolvedCatalog.some((item) => item.type === "box")) {
      return failure("invalid", "Grouping requires a box block");
    }

    const result = withFactory(() =>
      groupBlocks(getConfig(), ids, (children) =>
        context.host.createBlock("box", { children: children as Node[] }),
      ),
    );

    if (result && "error" in result) {
      return result;
    }

    return result
      ? publish(result.config, result.id)
      : failure("invalid", "Select at least two siblings");
  }

  function ungroup(id: string): Result<string[]> {
    const error = checkIds([id]);

    if (error) {
      return error;
    }

    const result = ungroupBlock(getConfig(), id);

    return result ? publish(result.config, result.ids) : failure("invalid", "Expected a box block");
  }

  function toggleVisibility(
    id: string,
    mode: "desktop" | "mobile" = "desktop",
    ids = [id],
  ): Result {
    if (context.disposed) {
      return closed;
    }

    const target = locate(getConfig(), id);

    if (!target) {
      return missing(id);
    }

    return patchMany(ids, { layout: { hidden: toggleHidden(target.block, mode) } });
  }

  return {
    patch,
    patchMany,
    update,
    rename,
    duplicate,
    duplicateMany,
    remove: (id: string) => removeMany([id]),
    removeMany,
    move: (id: string, direction: 1 | -1) => moveMany([id], direction),
    moveMany,
    group,
    ungroup,
    toggleVisibility,
  };
}
