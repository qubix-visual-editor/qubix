import { captureRuntimeLinkClickFromEvent } from "@qubix-editor/core/integration";

import type { PageInput } from "./types.js";
import type { QubixNode } from "@qubix-editor/core/validation";

function findNode(nodes: QubixNode[], id: string): QubixNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;

    const child = node.children && findNode(node.children, id);

    if (child) return child;
  }
}

// A teleported modal can live outside the canvas. Filter by owner before dispatch.
export function listenForLinks(
  root: HTMLElement,
  scope: string,
  input: () => PageInput,
  openModal: (id: string) => void,
) {
  // Only mounted pages need an owner. Keep process-local IDs out of server HTML.
  const doc = root.ownerDocument;

  root.setAttribute("data-qubix-owner", scope);

  const click = (event: MouseEvent) => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const owner = target.closest("[data-qubix-owner]");

    if (owner?.getAttribute("data-qubix-owner") !== scope) return;

    const { config, actions } = input();

    captureRuntimeLinkClickFromEvent(event, {
      actions,
      openModal,
      resolveNodeById(id) {
        const node = findNode(config.blocks, id);

        if (node) return node;

        for (const modal of Object.values(config.modals ?? {})) {
          const child = findNode(modal.blocks, id);

          if (child) return child;
        }
      },
      previewEnabled: true,
    });
  };

  doc.addEventListener("click", click, true);

  return () => {
    doc.removeEventListener("click", click, true);
    root.removeAttribute("data-qubix-owner");
  };
}
