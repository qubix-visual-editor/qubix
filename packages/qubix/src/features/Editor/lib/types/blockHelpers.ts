import { type ComponentType } from "react";

import { type QubixNode } from "@/validation";

export type BlockCharacteristicsComponent<T extends string = string> = ComponentType<{
  block: QubixNode<T>;
  targetBlockIds?: string[];
}>;
