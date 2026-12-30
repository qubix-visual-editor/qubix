import { getValueForMode } from "./deviceValue";

import type { QubixNode } from "../validation";

export type HiddenOn = "desktop" | "mobile" | "both";

export function hiddenOn(block: QubixNode): HiddenOn | undefined {
  const hidden = block.layout?.hidden;

  if (!hidden) return;

  const desktop = getValueForMode(hidden, "desktop");
  const mobile = getValueForMode(hidden, "mobile");

  if (desktop) return mobile ? "both" : "desktop";

  return mobile ? "mobile" : undefined;
}

export function toggleHidden(block: QubixNode, mode: "desktop" | "mobile") {
  const current = hiddenOn(block);
  const flags = {
    desktop: current === "desktop" || current === "both",
    mobile: current === "mobile" || current === "both",
  };

  flags[mode] = !flags[mode];

  if (flags.desktop === flags.mobile) return flags.desktop ? [true] : undefined;

  return [flags.desktop, flags.mobile];
}

// Only the renderer receives this view. History, validation and persistence keep the saved layout.
export function revealHidden<Node extends QubixNode>(blocks: Node[]): Node[] {
  let result: Node[] | undefined;

  blocks.forEach((node, index) => {
    const children = node.children && revealHidden(node.children);
    const hidden = hiddenOn(node);

    if (!hidden && children === node.children) return;

    result ??= blocks.slice();
    result[index] = {
      ...node,
      ...(children && { children }),
      ...(hidden && { layout: { ...node.layout, hidden: undefined } }),
    };
  });

  return result ?? blocks;
}
