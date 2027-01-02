import { getContext } from "svelte";

import type { PageCanvas, BlockProps } from "@qubix-editor/core/adapter";
import type { QubixRootProps } from "@qubix-editor/core/integration";
import type { Component, Snippet } from "svelte";

// Catalog components have heterogeneous, field-specific props.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type BlockComponent = Component<any>;

export type RootProps = Omit<QubixRootProps, "style"> & { style: string };

export type SvelteBlockProps = BlockProps & { rootProps: RootProps; renderChildren: Snippet };

export const key = Symbol("qubix");

export function useQubixContext() {
  const canvas = getContext<PageCanvas<BlockComponent>>(key);

  if (!canvas) throw Error("Missing Qubix Page");

  return canvas;
}

export function useDevice() {
  const canvas = useQubixContext();

  return () => canvas.mode;
}

export function useQubixModalRuntime() {
  const canvas = useQubixContext();

  return {
    openModal: canvas.openModal,
    closeModal: canvas.closeModal,
    get openedModalId() {
      return canvas.openedModalId;
    },
  };
}

// Svelte spreads a CSS declaration string onto the root element.
export function css(style: object) {
  return Object.entries(style)
    .filter(([, v]) => v != null)
    .map(([name, value]) => {
      const property = name.startsWith("--")
        ? name
        : name.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());

      return property + ":" + value;
    })
    .join(";");
}
