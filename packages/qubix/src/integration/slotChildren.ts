import { isValidElement, type ReactNode } from "react";

import { getSlotChildTitle, getSlotChildTitlePrefix } from "@/lib/slotChildTitles";

import { type QubixNode } from "@/validation";

import { type RenderOptions } from "./types";

import type { QubixDevice } from "./QubixDeviceProvider";

type SlotItem = {
  key: string;
  title?: string;
  content: ReactNode;
};

function isQubixNodeChildren(
  children: ReactNode[] | QubixNode[] | undefined,
): children is QubixNode[] {
  if (!Array.isArray(children) || children.length === 0) {
    return false;
  }

  return children.every(
    (child) => typeof child === "object" && child !== null && "id" in child && "type" in child,
  );
}

function normalizeChildrenArray(
  children: ReactNode | ReactNode[] | QubixNode[] | undefined,
): ReactNode[] | QubixNode[] {
  if (Array.isArray(children)) {
    return children;
  }

  return children ? [children] : [];
}

function getKeysFromRenderedChildren(content: ReactNode[]): string[] {
  return content.map((child, index) => {
    if (isValidElement(child) && child.key != null && child.key !== "") {
      return String(child.key);
    }

    return String(index);
  });
}

type RenderQubixNodeChildrenParams = {
  children: ReactNode | ReactNode[] | QubixNode[] | undefined;
  renderQubixNode?: (block: QubixNode, options: RenderOptions) => ReactNode;
  device: QubixDevice;
};

export function renderBlockChildren({
  children,
  renderQubixNode,
  device,
}: RenderQubixNodeChildrenParams): ReactNode[] {
  const childrenArray = normalizeChildrenArray(children);

  if (!isQubixNodeChildren(childrenArray)) {
    return childrenArray as ReactNode[];
  }

  return childrenArray.map((child) => renderQubixNode?.(child, { mode: device }) ?? null);
}

type RenderSlotChildrenParams = RenderQubixNodeChildrenParams & {
  titleFallbackPrefix?: string;
  parentBlockType?: QubixNode["type"];
  titleOverrides?: string[];
};

function renderSlotChildren({
  children,
  renderQubixNode,
  device,
  titleFallbackPrefix,
  parentBlockType,
  titleOverrides,
}: RenderSlotChildrenParams): {
  renderedChildren: ReactNode[];
  titles: string[];
  keys: string[];
} {
  const childrenArray = normalizeChildrenArray(children);
  const hasBlockChildren = isQubixNodeChildren(childrenArray);
  const resolvedTitlePrefix =
    titleFallbackPrefix ??
    (parentBlockType ? getSlotChildTitlePrefix(parentBlockType) : undefined) ??
    "Slot";

  const renderedChildren = hasBlockChildren
    ? childrenArray.map((child) => renderQubixNode?.(child, { mode: device }) ?? null)
    : (childrenArray as ReactNode[]);

  const titles = titleOverrides?.length
    ? titleOverrides
    : hasBlockChildren
      ? childrenArray.map((child, index) =>
          parentBlockType
            ? getSlotChildTitle(child, index, parentBlockType)
            : child.layerTitle || `${resolvedTitlePrefix} ${index + 1}`,
        )
      : renderedChildren.map((_, index) => `${resolvedTitlePrefix} ${index + 1}`);

  const keys = hasBlockChildren
    ? childrenArray.map((child, index) => child.id || String(index))
    : getKeysFromRenderedChildren(renderedChildren);

  return { renderedChildren, titles, keys };
}

type ResolveLabeledSlotItemsParams = {
  titleOverrides?: string[];
} & RenderSlotChildrenParams;

export function resolveLabeledSlotItems({
  titleOverrides,
  ...renderParams
}: ResolveLabeledSlotItemsParams): SlotItem[] {
  const { renderedChildren, titles, keys } = renderSlotChildren({
    ...renderParams,
    titleOverrides,
  });

  return renderedChildren.map((content, index) => ({
    key: keys[index],
    title: titles[index],
    content,
  }));
}
