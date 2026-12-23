import { isHorizontalLayout, layoutDirection } from "./dropLayout";

import type { DropHit } from "./geometry";

type InsertionPoint = {
  parent: HTMLElement | null;
  before: Node | null;
};

function treeBranch(anchor: HTMLElement) {
  const sibling = anchor.nextElementSibling;

  return sibling instanceof HTMLElement && sibling.hasAttribute("data-layer-branch")
    ? sibling
    : null;
}

function treeInsertionPoint(hit: DropHit): InsertionPoint {
  const { anchor, position } = hit;
  const branch = treeBranch(anchor);

  if (position.side === "inside" && !position.id) {
    return { parent: anchor.parentElement, before: null };
  }

  if (position.side === "inside" && branch) {
    return { parent: branch, before: null };
  }

  const afterAnchor = branch ?? anchor;

  return {
    parent: anchor.parentElement,
    before: position.side === "before" ? anchor : afterAnchor.nextSibling,
  };
}

export function insertionPoint(hit: DropHit): InsertionPoint | undefined {
  if (hit.tree) return treeInsertionPoint(hit);

  const { parent, cell } = hit.destination;

  if (cell && cell.parentElement !== parent) return;

  return { parent, before: cell && hit.position.side === "after" ? cell.nextSibling : cell };
}

export function gapDirection(parent: HTMLElement) {
  const direction = layoutDirection(parent);

  if (direction === "grid") {
    return isHorizontalLayout(parent) ? "grid" : "column";
  }

  return direction === "row" ? "row" : "column";
}

export function isNestedTreeGap(hit: DropHit, parent: HTMLElement) {
  return (
    hit.tree &&
    hit.position.side === "inside" &&
    !!hit.position.id &&
    !parent.hasAttribute("data-layer-branch")
  );
}
