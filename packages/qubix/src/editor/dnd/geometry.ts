import { t } from "@qubix-editor/locale";

import { locate } from "../../document/canvas";
import { isBlockSlot } from "../../document/isSlot";
import { targetAt, targetRect } from "../canvas/selection";
import { blockName } from "../core/commands/blockName";

import {
  layoutAxis,
  hasUnmarkedChildren,
  hasChildDropZones,
  DROP_CELL,
  DROP_PARENT,
  cellNode,
  isDropParent,
  ownerOf,
  ownedDropParent,
  siblingDestination,
  visibleChildIds,
  missingMarkers,
  type CanvasDestination,
} from "./dropLayout";

import type { Target } from "../core/commands/drop";
import type { EmbeddedEnvironment } from "../provider/context";

export function sideFor(ratio: number, container: boolean): Target["side"] {
  if (container && ratio >= 0.25 && ratio <= 0.75) {
    return "inside";
  }

  return ratio < 0.5 ? "before" : "after";
}

function distanceToRect(rect: DOMRect, x: number, y: number) {
  return Math.hypot(
    Math.max(rect.left - x, 0, x - rect.right),
    Math.max(rect.top - y, 0, y - rect.bottom),
  );
}

// A flex gap belongs to the container in the DOM, but points between its children.
function nearestLayoutChild(container: Element, scope: string, x: number, y: number) {
  let nearest: HTMLElement | null = null;
  let distance = Infinity;

  for (const child of container.children) {
    const node = cellNode(child, scope);

    if (!node) {
      continue;
    }

    const bounds = targetRect(node);

    if (!bounds) {
      continue;
    }

    const delta = distanceToRect(bounds, x, y);

    if (delta < distance) {
      nearest = node;
      distance = delta;
    }
  }

  return nearest;
}

function dropPrefix(side: Target["side"]) {
  if (side === "before") {
    return t("embedded.dropBefore");
  }

  if (side === "after") {
    return t("embedded.dropAfter");
  }

  return t("embedded.dropInside");
}

function dropMarker(rect: DOMRect) {
  return {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    background: "color-mix(in srgb, var(--qubix-outline) 10%, transparent)",
    outline: "2px solid var(--qubix-outline)",
  };
}

type DropSurface =
  | { tree: true; destination?: never }
  | { tree: false; destination: CanvasDestination };

type Surface = DropSurface & {
  anchor: HTMLElement;
  rect: DOMRect;
  position: Target;
  location: ReturnType<typeof locate>;
};

function sideAt(rect: DOMRect, x: number, y: number, container: boolean, parent?: HTMLElement) {
  const axis = parent && layoutAxis(parent);
  const ratio = axis?.horizontal ? (x - rect.left) / rect.width : (y - rect.top) / rect.height;

  return sideFor(axis?.reversed ? 1 - ratio : ratio, container);
}

function treeSurface(
  env: EmbeddedEnvironment,
  row: HTMLElement,
  x: number,
  y: number,
): Surface | undefined {
  const rect = targetRect(row);

  if (!rect) return;

  const id = row.dataset.qubixNodeId;
  const location = locate(env.pageConfig, id);
  const side = location ? sideAt(rect, x, y, isBlockSlot(location.block)) : "inside";

  return {
    tree: true,
    location,
    anchor: row,
    rect,
    position: { id, side, tree: true, modalId: location?.modalId ?? row.dataset.modal },
  };
}

function insideSurface(env: EmbeddedEnvironment, parent: HTMLElement): Surface | undefined {
  const owner = ownerOf(parent, env.scope);

  if (!owner) return;

  const location = locate(env.pageConfig, owner.id);

  if (owner.id && (!location || !isBlockSlot(location.block))) return;

  if (hasUnmarkedChildren(parent)) return missingMarkers(location?.block.type ?? "canvas");

  const rect = parent.getBoundingClientRect();

  return {
    tree: false,
    location,
    anchor: parent,
    rect,
    destination: { parent, cell: null },
    position: { id: owner.id, modalId: location?.modalId ?? owner.modalId, side: "inside" },
  };
}

function nodeSurface(
  env: EmbeddedEnvironment,
  anchor: HTMLElement,
  element: Element,
  x: number,
  y: number,
): Surface | undefined {
  const id = anchor.dataset.qubixNodeId;
  const location = locate(env.pageConfig, id);
  const rect = targetRect(anchor);

  if (!location || !rect) return;

  const siblings = siblingDestination(anchor, env.scope);
  const side = sideAt(rect, x, y, isBlockSlot(location.block), siblings?.parent);

  if (side === "inside") {
    const parent = ownedDropParent(anchor, element);

    if (parent) return insideSurface(env, parent);

    if (hasChildDropZones(anchor)) return;

    return missingMarkers(location.block.type);
  }

  if (!siblings) {
    if (ownedDropParent(anchor, element)) return;

    return missingMarkers(location.parent?.type ?? "canvas");
  }

  if (hasUnmarkedChildren(siblings.parent))
    return missingMarkers(location.parent?.type ?? "canvas");

  const owner = ownerOf(siblings.parent, env.scope);

  if (
    !owner ||
    owner.id !== location.parent?.id ||
    (!owner.id && owner.modalId !== location.modalId)
  )
    return;

  return {
    tree: false,
    location,
    anchor,
    rect,
    destination: siblings,
    position: { id, side, modalId: location.modalId },
  };
}

function canvasSurface(env: EmbeddedEnvironment, element: Element, x: number, y: number) {
  if (element.closest("[hidden]")) return;

  if (isDropParent(element)) {
    if (!ownerOf(element, env.scope)) return;

    const nearest = nearestLayoutChild(element, env.scope, x, y);

    if (nearest) return nodeSurface(env, nearest, element, x, y);

    return insideSurface(env, element);
  }

  const anchor = element.matches(DROP_CELL)
    ? cellNode(element, env.scope)
    : targetAt(element, env.scope);

  if (anchor) return nodeSurface(env, anchor, element, x, y);

  // A portal or root may contain decorations outside its cells.
  const parent = element.closest(DROP_PARENT);

  if (isDropParent(parent) && !element.closest("[data-qubix-node-scope]"))
    return insideSurface(env, parent);
}

export type DropHit = Pick<Surface, "anchor" | "position"> & {
  marker: ReturnType<typeof dropMarker>;
  hint: string;
} & DropSurface;

export function hitTest(
  env: EmbeddedEnvironment,
  x: number,
  y: number,
  element = document.elementFromPoint(x, y),
): DropHit | undefined {
  if (!element) return;

  const panel = element.closest<HTMLElement>("[data-qubix-embedded-ui]");

  if (panel && panel.dataset.qubixEmbeddedUi !== env.scope) return;

  const row = panel && element.closest<HTMLElement>("[data-layer-row]");

  if (panel && !row) return;

  const hit = row ? treeSurface(env, row, x, y) : canvasSurface(env, element, x, y);

  if (!hit) return;

  const { anchor, rect, position, location } = hit;
  const name = location ? blockName(env, location.block) : row?.textContent || t("embedded.page");
  const result = {
    anchor,
    position,
    marker: dropMarker(rect),
    hint: `${dropPrefix(position.side)} · ${name}`,
  };

  if (hit.tree) return { ...result, tree: true };

  position.visibleIds = visibleChildIds(hit.destination.parent, env.scope);

  return { ...result, tree: false, destination: hit.destination };
}
