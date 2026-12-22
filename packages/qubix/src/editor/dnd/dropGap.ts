import styles from "./drag.module.css";

import type { DropHit } from "./geometry";

function insertionPoint({ anchor, tree, position: { side, id } }: DropHit) {
  if (tree) {
    const branch = anchor.nextElementSibling?.hasAttribute("data-layer-branch")
      ? anchor.nextElementSibling
      : null;
    if (side === "inside" && !id) return { parent: anchor.parentElement, before: null };
    if (side === "inside" && branch) return { parent: branch, before: null };
    return {
      parent: anchor.parentElement,
      before: side === "before" ? anchor : (branch ?? anchor).nextSibling,
    };
  }
  if (side === "inside") {
    if (!id) return { parent: anchor.firstElementChild ?? anchor, before: null };
    const layout = anchor.querySelector(".qubix-layout-container");
    if (layout?.closest("[data-qubix-node-scope]") === anchor)
      return { parent: layout, before: null };
    // Custom slots may own their layout. Avoid inserting into unrelated content.
    const children = anchor.querySelectorAll<HTMLElement>("[data-qubix-node-scope]");
    const last = Array.from(children)
      .reverse()
      .find((child) => child.parentElement?.closest("[data-qubix-node-scope]") === anchor);
    if (!last) return;
    return { parent: last.parentElement, before: last.nextSibling };
  }
  // Horizontal boxes wrap each node in a flex sizing element.
  const layout = anchor.parentElement?.closest(".qubix-layout-container");
  const cell =
    layout && layout === anchor.parentElement?.parentElement ? anchor.parentElement : anchor;
  return { parent: cell.parentElement, before: side === "before" ? cell : cell.nextSibling };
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
  function show(hit?: DropHit) {
    if (!hit) {
      clear();
      return;
    }
    if (
      current?.anchor === hit.anchor &&
      current.position.side === hit.position.side &&
      gap.isConnected
    )
      return;
    const point = insertionPoint(hit);
    if (!point?.parent) {
      clear();
      return hit.marker;
    }
    const { parent, before } = point;
    const style = getComputedStyle(parent);
    const horizontal = style.display.includes("flex") && style.flexDirection.startsWith("row");
    gap.dataset.dropGap = hit.position.side;
    gap.dataset.surface = hit.tree ? "tree" : "canvas";
    gap.dataset.direction = horizontal ? "row" : "column";
    gap.dataset.nested = String(
      hit.tree &&
        hit.position.side === "inside" &&
        !!hit.position.id &&
        !parent.hasAttribute("data-layer-branch"),
    );
    if (gap.parentElement !== parent || (before !== gap && before !== gap.nextSibling))
      parent.insertBefore(gap, before);
    current = hit;
  }
  function underPointer(el: Element | null) {
    return gap.isConnected && gap.contains(el) ? current : undefined;
  }
  return { show, clear, underPointer };
}
