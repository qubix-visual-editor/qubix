import React from "react";

import { getSlotCatalogMetadata } from "@/lib/slotChildTitles";

import { BoxRenderer } from "@/features/Editor/lib/BoxRenderer";
import { SlotRenderer } from "@/features/Editor/lib/SlotRenderer";

import { type ComponentsMap } from "@/integration/registry";
import { type QubixNode } from "@/validation";

import { createQubixNodeRegistry, type RenderOptions } from "../../../integration";

import { configureExternalComponentsRegistry } from "./externalComponentsRegistry";

let blockRegistryIntegration: ReturnType<typeof createQubixNodeRegistry> | null = null;

function assignSlotRenderer(
  registry: ReturnType<typeof createQubixNodeRegistry>["registry"],
  type: string,
  render: (block: QubixNode) => React.ReactElement,
) {
  if (type in registry) {
    registry[type as keyof typeof registry].render = render as (
      block: QubixNode,
      options: RenderOptions,
    ) => React.ReactElement;
  }
}

function configureSlotRenderers(
  registry: ReturnType<typeof createQubixNodeRegistry>["registry"],
  types: string[],
) {
  for (const type of types) {
    const metadata = getSlotCatalogMetadata(type as QubixNode["type"]);
    if (!metadata) {
      continue;
    }

    assignSlotRenderer(registry, type, (block) => <SlotRenderer block={block} />);
  }
}

export const configureBlockRegistry = (components: ComponentsMap) => {
  const integration = createQubixNodeRegistry(components);

  configureExternalComponentsRegistry(components);

  if (integration.registry.box) {
    integration.registry.box.render = (block) => {
      return <BoxRenderer block={block as QubixNode<"box">} />;
    };
  }

  configureSlotRenderers(integration.registry, Object.keys(components));

  blockRegistryIntegration = integration;
};

const getConfiguredRegistry = () => {
  if (!blockRegistryIntegration) {
    throw new Error(
      "[blockRegistry]: not configured. Pass `components` to `renderEditor()` before rendering.",
    );
  }

  return blockRegistryIntegration;
};

export const getRenderQubixNode = () => getConfiguredRegistry().renderQubixNode;
