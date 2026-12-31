import * as React from "react";

import { type QubixNode, type DeviceStyles, type DeviceLayout } from "@/validation";

import { getStylesForMode } from "./qubixStyles";
import { getQubixRootProps, type QubixRootProps } from "./qubixSurface";
import { type BlockRegistry, type BlockRegistryEntry, type RenderOptions } from "./types";
import { getLayoutForMode } from "./utils";

type RenderQubixNodeFunction<Node extends QubixNode = QubixNode> = (
  block: Node,
  options: RenderOptions,
) => React.ReactElement | null;

export type QubixNodeByType<Node extends QubixNode, Type extends Node["type"]> = Extract<
  Node,
  { type: Type }
>;

type BivariantComponent<Props> = {
  bivarianceHack: (props: Props) => React.ReactNode | React.JSX.Element | null;
}["bivarianceHack"];

export type ComponentsMap<Node extends QubixNode = QubixNode> = {
  [Type in Node["type"]]: BivariantComponent<
    QubixNodeByType<Node, Type>["props"] & {
      rootProps: QubixRootProps;
      layout: DeviceLayout;
      styles?: DeviceStyles;
    }
  >;
};

export function createQubixNodeRegistry<Node extends QubixNode = QubixNode>(
  components: ComponentsMap<Node>,
): {
  registry: BlockRegistry<Node["type"]>;
  renderQubixNode: RenderQubixNodeFunction<Node>;
} {
  const registry = {} as BlockRegistry<Node["type"]>;

  for (const key of Object.keys(components) as Node["type"][]) {
    registry[key] = {
      render: (block: Node, options: RenderOptions) => {
        const mode = options.mode || "desktop";
        const layout = getLayoutForMode(block.layout, mode);
        const styles = block.styles && getStylesForMode(block.styles, mode);
        const Component = components[key] as React.ComponentType<Record<string, unknown>>;

        return (
          <Component
            rootProps={getQubixRootProps(layout, { type: block.type, styles })}
            {...(block.props as Record<string, unknown>)}
            layout={layout}
            {...(styles && { styles })}
            children={block.children}
          />
        );
      },
    } as BlockRegistryEntry;
  }

  const renderQubixNode: RenderQubixNodeFunction<Node> = (block, options) => {
    const entry = registry[block.type as Node["type"]];

    if (!entry) {
      console.warn(`Unknown block type: ${block.type}`);

      return null;
    }

    return (entry.render as (input: Node, config: RenderOptions) => React.ReactElement)(
      block,
      options,
    );
  };

  return { registry, renderQubixNode };
}
