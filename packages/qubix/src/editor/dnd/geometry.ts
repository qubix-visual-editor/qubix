import { t } from "@qubix-editor/locale";

import { locate } from "../../document/canvas";
import { isBlockSlot } from "../../document/isSlot";
import { targetAt, targetRect } from "../canvas/selection";
import { blockName } from "../core/commands/blockName";

import type { Target } from "./drop";
import type { EmbeddedEnvironment } from "../provider/context";

export function sideFor(ratio: number, container: boolean): Target["side"] {
  if (container && ratio >= 0.25 && ratio <= 0.75) return "inside";
  return ratio < 0.5 ? "before" : "after";
}

export function hitTest(env: EmbeddedEnvironment, x: number, y: number) {
  const el = document.elementFromPoint(x, y);
  if (!el) return;
  const panel = el.closest<HTMLElement>("[data-qubix-embedded-ui]");
  const row = panel ? el.closest<HTMLElement>("[data-layer-row]") : null;
  if (panel && (panel.dataset.qubixEmbeddedUi !== env.scope || !row)) return;
  const canvas = el.closest<HTMLElement>("[data-qubix-canvas]");
  let target = row ?? targetAt(el, env.scope);
  // A flex gap belongs to the container in the DOM, but points between its children.
  if (!row && target && el.classList.contains("qubix-layout-container")) {
    let distance = Infinity;
    for (const child of el.children) {
      const node = child.matches("[data-qubix-node-scope]")
        ? child
        : child.querySelector("[data-qubix-node-scope]");
      if (!(node instanceof HTMLElement) || node.dataset.qubixNodeScope !== env.scope) continue;
      const bounds = targetRect(node);
      if (!bounds) continue;
      const delta = Math.hypot(
        Math.max(bounds.left - x, 0, x - bounds.right),
        Math.max(bounds.top - y, 0, y - bounds.bottom),
      );
      if (delta < distance) {
        target = node;
        distance = delta;
      }
    }
  }
  if (!target && canvas?.dataset.qubixCanvas !== env.scope) return;
  const id = target?.dataset.qubixNodeId;
  const location = locate(env.pageConfig, id);
  const modalId = location?.modalId ?? row?.dataset.modal;
  const rect = target ? targetRect(target) : canvas?.getBoundingClientRect();
  if (!rect) return;
  let horizontal = false;
  let reversed = false;
  if (!row && target && location?.parent) {
    // Layouts may wrap each child in a grid cell or a flex sizing element.
    let parent = target.parentElement;
    while (parent && !parent.hasAttribute("data-qubix-node-scope")) {
      const style = getComputedStyle(parent);
      if (style.display.includes("grid") || style.display.includes("flex")) {
        horizontal = style.display.includes("grid")
          ? style.gridTemplateColumns.split(" ").length > 1
          : style.flexDirection.startsWith("row");
        reversed =
          style.flexDirection.endsWith("reverse") !== (horizontal && style.direction === "rtl");
      }
      if (
        parent.classList.contains("qubix-layout-container") ||
        parent.hasAttribute("data-qubix-root")
      )
        break;
      parent = parent.parentElement;
    }
  }
  const ratio = horizontal ? (x - rect.left) / rect.width : (y - rect.top) / rect.height;
  const side = location
    ? sideFor(reversed ? 1 - ratio : ratio, isBlockSlot(location.block))
    : "inside";
  const position: Target = { id, modalId, side };
  const marker = {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    background: "#2563eb19",
    outline: "2px solid #2563eb",
  };
  const name = location ? blockName(env, location.block) : row?.textContent || t("embedded.page");
  const prefix =
    side === "before"
      ? t("embedded.dropBefore")
      : side === "after"
        ? t("embedded.dropAfter")
        : t("embedded.dropInside");
  return { position, marker, anchor: target ?? canvas!, tree: !!row, hint: prefix + " · " + name };
}
export type DropHit = NonNullable<ReturnType<typeof hitTest>>;
