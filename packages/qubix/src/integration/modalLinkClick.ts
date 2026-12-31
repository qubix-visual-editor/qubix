import { parseActionNameFromHref, parseModalIdFromHref } from "./modalLinkHref";

import type { QubixNode } from "@/validation";
import type { MouseEvent } from "react";

export type RuntimeActionContext = {
  actionName: string;
  href: string;
  nodeId?: string;
  node?: QubixNode;
  target?: Element;
  anchor?: HTMLAnchorElement;
};

export type RuntimeActionHandler = (context: RuntimeActionContext) => void;

type RuntimeActionsMap = Record<string, RuntimeActionHandler>;

export type RuntimeNodeResolver = (nodeId: string) => QubixNode | undefined;

export function handleRuntimeLinkClick({
  event,
  href,
  target,
  anchor,
  nodeId,
  resolveNodeById,
  openModal,
  actions,
  previewEnabled,
}: {
  event: Pick<MouseEvent<HTMLElement>, "preventDefault" | "stopPropagation">;
  href: string | undefined;
  target?: Element;
  anchor?: HTMLAnchorElement;
  nodeId?: string;
  resolveNodeById: RuntimeNodeResolver | undefined;
  openModal: ((modalId: string) => void) | undefined;
  actions: RuntimeActionsMap | undefined;
  previewEnabled: boolean;
}): boolean {
  if (!previewEnabled) {
    return false;
  }

  const modalId = parseModalIdFromHref(href);

  if (modalId) {
    event.preventDefault();
    event.stopPropagation();
    openModal?.(modalId);

    return true;
  }

  const actionName = parseActionNameFromHref(href);

  if (!actionName) {
    return false;
  }

  const action = actions && Object.hasOwn(actions, actionName) ? actions[actionName] : undefined;
  const actionContext: RuntimeActionContext = {
    actionName,
    href: (href ?? "").trim(),
    nodeId,
    node: nodeId ? resolveNodeById?.(nodeId) : undefined,
    target,
    anchor,
  };

  // Inside editor checker
  if (actions?.["__QUBIX__"]) {
    alert(`actionName: ${actionName}`);
    console.log("actionContext", actionContext);

    event.preventDefault();
    event.stopPropagation();

    return true;
  }

  if (!action) {
    return false;
  }

  event.preventDefault();
  event.stopPropagation();

  action(actionContext);

  return true;
}

export function captureRuntimeLinkClickFromEvent(
  event: Pick<MouseEvent<HTMLElement>, "target" | "preventDefault" | "stopPropagation">,
  {
    openModal,
    actions,
    previewEnabled,
    resolveNodeById = undefined,
  }: {
    openModal: ((modalId: string) => void) | undefined;
    actions: RuntimeActionsMap | undefined;
    previewEnabled: boolean;
    resolveNodeById?: RuntimeNodeResolver;
  },
): boolean {
  const target = event.target;

  if (!(target instanceof Element)) {
    return false;
  }

  const anchor = target.closest("a");

  if (!anchor) {
    return false;
  }

  const rawNodeId = target.closest("[data-qubix-node-id]")?.getAttribute("data-qubix-node-id");
  const nodeId = rawNodeId?.trim() || undefined;

  return handleRuntimeLinkClick({
    event,
    href: anchor.getAttribute("href") ?? undefined,
    target,
    anchor,
    nodeId,
    resolveNodeById,
    openModal,
    actions,
    previewEnabled,
  });
}
