import { type ReactElement } from "react";

import type { QubixDevice } from "./QubixDeviceProvider";
import type { QubixNode } from "@/validation";

export type RenderOptions = {
  mode?: QubixDevice;
  selectedFrameId?: string;
};

export type BlockRenderer = (block: QubixNode, options: RenderOptions) => ReactElement;

export interface BlockRegistryEntry {
  render: BlockRenderer;
}

export type BlockRegistry<BlockType extends string> = {
  [K in BlockType]: BlockRegistryEntry;
};
