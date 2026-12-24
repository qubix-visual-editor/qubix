import { type PageConfig } from "@/validation";

import { moveSiblingInConfig } from "./parentSlots";

export function moveFrameDown(config: PageConfig, blockId: string): PageConfig {
  return moveSiblingInConfig(config, blockId, 1);
}
