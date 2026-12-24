import React from "react";

import { type ComponentsMap } from "@/integration/registry";

let componentsIntegration: ComponentsMap | null = null;

export const configureExternalComponentsRegistry = (components: ComponentsMap) => {
  componentsIntegration = components;
};

export const getBlockComponent = (blockType: string) => {
  if (!componentsIntegration) {
    throw new Error(
      "[externalComponentsRegistry]: components not configured. Pass `components` to `renderEditor()` before rendering.",
    );
  }

  return componentsIntegration[blockType as keyof ComponentsMap] as React.ComponentType<
    Record<string, unknown>
  >;
};
