import {
  QUBIX_DROP_PARENT_ATTR,
  QUBIX_DROP_CELL_ATTR,
  QUBIX_LAYOUT_ATTR,
  type QubixDropLayout,
} from "../../integration/qubixDrop";

export const DROP_PARENT = `[${QUBIX_DROP_PARENT_ATTR}]`;

export const DROP_CELL = `[${QUBIX_DROP_CELL_ATTR}]`;

const NODE = "[data-qubix-node-id][data-qubix-node-scope]";
const OWNER = "[data-qubix-drop-owner]";
const ROOT = "[data-qubix-drop-root]";
const boundary = [NODE, OWNER, ROOT].join(",");

export type CanvasDestination = { parent: HTMLElement; cell: HTMLElement | null };

const warned = new Set<string>();

export function missingMarkers(type: string): undefined {
  if (process.env.NODE_ENV === "production" || warned.has(type)) return;

  warned.add(type);
  console.warn(
    `[Qubix] Canvas drop disabled for "${type}". Mark the container with getQubixDropParentProps() and its children with <RenderBlockChildren dropCells /> or getQubixDropCellProps().`,
  );
}

export function layoutDirection(parent: HTMLElement): QubixDropLayout | undefined {
  const layout = parent.getAttribute(QUBIX_LAYOUT_ATTR);

  if (layout === "column" || layout === "row" || layout === "grid") return layout;
}

export function isDropParent(element: Element | null): element is HTMLElement {
  return (
    element instanceof HTMLElement &&
    element.matches(DROP_PARENT) &&
    !!layoutDirection(element) &&
    !element.closest("[hidden]")
  );
}

export function ownerOf(parent: HTMLElement, scope: string) {
  const owner = parent.closest<HTMLElement>(boundary);

  if (!owner) return;

  const data = owner.dataset;

  if (owner.matches(ROOT)) {
    if (data.qubixDropRoot === scope) return { id: undefined, modalId: data.qubixDropModal };

    return;
  }

  if (owner.matches(OWNER)) {
    if (data.qubixDropScope === scope && data.qubixDropOwner) return { id: data.qubixDropOwner };

    return;
  }

  if (data.qubixNodeScope === scope && data.qubixNodeId) return { id: data.qubixNodeId };
}

export function ownedDropParent(anchor: HTMLElement, pointer: Element) {
  const pointed = pointer.closest(DROP_PARENT);

  if (isDropParent(pointed) && pointed.closest(boundary) === anchor) return pointed;

  return Array.from(anchor.querySelectorAll<HTMLElement>(DROP_PARENT)).find(
    (parent) => isDropParent(parent) && parent.closest(boundary) === anchor,
  );
}

// A panel may delegate drops to its child blocks without owning a list of cells.
export function hasChildDropZones(anchor: HTMLElement) {
  return Array.from(anchor.querySelectorAll(DROP_PARENT)).some((parent) => {
    const child = parent.closest(boundary);

    return child?.matches(NODE) && child.parentElement?.closest(boundary) === anchor;
  });
}

// Do not treat a partially migrated list as an empty slot.
export function hasUnmarkedChildren(parent: HTMLElement) {
  return Array.from(parent.children).some(
    (child) =>
      !child.matches(DROP_CELL) &&
      !child.hasAttribute("hidden") &&
      (child.matches(NODE) || !!child.querySelector(NODE)),
  );
}

export function cellNode(cell: Element, scope: string) {
  if (!cell.matches(DROP_CELL) || cell.closest("[hidden]")) return null;

  const node = cell.matches(NODE) ? cell : cell.querySelector(NODE);

  if (
    !(node instanceof HTMLElement) ||
    node.dataset.qubixNodeScope !== scope ||
    node.closest("[hidden]")
  )
    return null;

  return node.closest(DROP_CELL) === cell ? node : null;
}

export function siblingDestination(
  anchor: HTMLElement,
  scope: string,
): CanvasDestination | undefined {
  const cell = anchor.closest<HTMLElement>(DROP_CELL);

  if (!cell || cellNode(cell, scope) !== anchor || !isDropParent(cell.parentElement)) return;

  return { parent: cell.parentElement, cell };
}

export function visibleChildIds(parent: HTMLElement, scope: string) {
  const ids: string[] = [];

  for (const cell of parent.children) {
    const id = cellNode(cell, scope)?.dataset.qubixNodeId;

    if (id) ids.push(id);
  }

  return ids;
}

export function isHorizontalLayout(parent: HTMLElement) {
  const layout = layoutDirection(parent);

  if (layout !== "grid") return layout === "row";

  const tracks = getComputedStyle(parent).gridTemplateColumns;

  return !!tracks && tracks.split(" ").filter(Boolean).length > 1;
}

export function layoutAxis(parent: HTMLElement) {
  const horizontal = isHorizontalLayout(parent);
  const rtl = horizontal && getComputedStyle(parent).direction === "rtl";

  return { horizontal, reversed: parent.hasAttribute("data-qubix-reverse") !== rtl };
}
