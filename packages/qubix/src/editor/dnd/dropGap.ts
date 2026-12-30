import { insertionPoint, gapDirection, isNestedTreeGap } from "./gapInsertion";

import styles from "./drag.module.css";

import type { DropHit } from "./geometry";

function shouldMoveGap(gap: HTMLElement, parent: HTMLElement, before: Node | null) {
  return gap.parentElement !== parent || (before !== gap && before !== gap.nextSibling);
}

// A transient layout item, owned by this pointer gesture only. It never enters pageConfig.
export function createDropGap(label: string) {
  const gap = document.createElement("div");

  gap.className = styles.gap;
  gap.setAttribute("aria-hidden", "true");

  const text = document.createElement("span");

  text.textContent = label;
  gap.append(text);

  let current: DropHit | undefined;

  function clear() {
    gap.remove();
    current = undefined;
  }

  function matches(hit: DropHit) {
    return (
      current &&
      current.anchor === hit.anchor &&
      current.destination?.parent === hit.destination?.parent &&
      current.destination?.cell === hit.destination?.cell &&
      current.position.side === hit.position.side &&
      gap.isConnected
    );
  }

  function show(hit?: DropHit) {
    if (!hit) {
      clear();

      return;
    }

    if (matches(hit)) {
      current = hit;

      return;
    }

    const point = insertionPoint(hit);

    if (!point?.parent) {
      clear();

      return hit.marker;
    }

    const { parent, before } = point;

    gap.dataset.dropGap = hit.position.side;
    gap.dataset.surface = hit.tree ? "tree" : "canvas";
    gap.dataset.direction = gapDirection(parent);
    gap.dataset.nested = String(isNestedTreeGap(hit, parent));

    if (shouldMoveGap(gap, parent, before)) {
      parent.insertBefore(gap, before);
    }

    current = hit;
  }

  function underPointer(element: Element | null) {
    return gap.isConnected && gap.contains(element) ? current : undefined;
  }

  return { show, clear, underPointer, matches };
}
