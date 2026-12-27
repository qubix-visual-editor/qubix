import { generateNKeysBetween } from "fractional-indexing";
import type { PageConfig, QubixNode } from "@qubix-editor/editor/validation";
import { compare } from "./fields";

export type Position = { parent: string | null; modal: string | null; order: string };

export type Entries = Map<string, { block: QubixNode; position: Position }>;

// Keep the longest increasing subsequence, so moving one child changes one position.
function stableIndices(keys: (string | undefined)[]) {
  const tails: number[] = [];

  const predecessors: number[] = [];

  keys.forEach((key, index) => {
    if (!key) {
      return;
    }

    let low = 0;

    let high = tails.length;

    while (low < high) {
      const middle = (low + high) >> 1;

      if (keys[tails[middle]]! < key) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }

    predecessors[index] = tails[low - 1] ?? -1;
    tails[low] = index;
  });

  const stable: number[] = [];

  for (let index = tails.at(-1) ?? -1; index >= 0; index = predecessors[index]) {
    stable.push(index);
  }

  return stable.reverse();
}

export function ranks(keys: (string | undefined)[]) {
  const result: string[] = [];

  let previous: string | null = null;

  for (const index of [...stableIndices(keys), keys.length]) {
    const next = keys[index] ?? null;

    const gap = index - result.length;

    if (gap > 0) {
      for (const rank of generateNKeysBetween(previous, next, gap)) {
        result.push(rank);
      }
    }

    if (next !== null) {
      result.push(next);
    }

    previous = next;
  }

  return result;
}

function breakCycles(entries: Entries) {
  // Repair the projection deterministically. Keep the repair local to avoid another transaction.
  const visited = new Set<string>();

  for (const id of entries.keys()) {
    const path = new Set<string>();

    let cursor: string | null = id;

    while (cursor !== null && !visited.has(cursor)) {
      const node = entries.get(cursor);

      if (!node) {
        break;
      }

      if (path.has(cursor)) {
        const ancestors = [...path];

        const cycle = ancestors.slice(ancestors.indexOf(cursor));

        entries.get(cycle.sort()[0])!.position.parent = null;
        break;
      }

      path.add(cursor);
      cursor = node.position.parent;
    }

    for (const key of path) {
      visited.add(key);
    }
  }
}

export function assembleTree(page: PageConfig, entries: Entries) {
  breakCycles(entries);

  for (const { block, position } of [...entries.values()].sort(
    (left, right) =>
      compare(left.position.order, right.position.order) || compare(left.block.id, right.block.id),
  )) {
    const parent = position.parent === null ? undefined : entries.get(position.parent);

    const siblings = parent?.position.modal === position.modal ? parent.block.children : undefined;

    const target =
      siblings ??
      (position.modal !== null ? page.modals[position.modal]?.blocks : undefined) ??
      page.blocks;

    target.push(block);
  }
}
