import { isValidElement, type ReactNode } from "react";

import { type QubixNode } from "@/validation";

import type { RenderQubixNodeFn } from "./qubixContext";
import type { QubixDevice } from "./QubixDeviceProvider";
import type { SlotContainerProps } from "./slotContainer";

export type SlotItem = {
  key: string;
  title?: string;
  content: ReactNode;
};

function isBlock(child: ReactNode | QubixNode): child is QubixNode {
  return typeof child === "object" && child !== null && "id" in child && "type" in child;
}

function normalizeChildrenArray(
  children: SlotContainerProps["children"],
): ReactNode[] | QubixNode[] {
  if (Array.isArray(children)) {
    return children;
  }

  return children == null || typeof children === "boolean" ? [] : [children];
}

export type SlotItemOptions = {
  parentBlockType?: QubixNode["type"];
  titleFallbackPrefix?: string;
  titleOverrides?: string[];
};

type SlotParams = SlotItemOptions & {
  children: SlotContainerProps["children"];
  renderQubixNode?: RenderQubixNodeFn;
  device: QubixDevice;
};

export function resolveSlotItems({
  children,
  renderQubixNode,
  device,
  parentBlockType,
  titleFallbackPrefix,
  titleOverrides,
}: SlotParams): SlotItem[] {
  const list = normalizeChildrenArray(children);
  const labeled = parentBlockType != null || titleFallbackPrefix != null || titleOverrides != null;
  const prefix = titleFallbackPrefix ?? "Slot";

  return list.map((child, index) => {
    const isNode = isBlock(child);
    const content = isNode ? (renderQubixNode?.(child, { mode: device }) ?? null) : child;
    const key = (isNode && child.id) || (isValidElement(content) && content.key) || String(index);
    const item: SlotItem = { key, content };

    if (labeled) {
      const layerTitle = isNode && child.layerTitle;

      item.title = titleOverrides?.[index] ?? (layerTitle || `${prefix} ${index + 1}`);
    }

    return item;
  });
}

export function resolveLabeledSlotItems(params: SlotParams): SlotItem[] {
  return resolveSlotItems({ ...params, titleFallbackPrefix: params.titleFallbackPrefix ?? "Slot" });
}
