import { type PageConfig } from "@/validation";

import { moveSiblingInConfig } from "./parentSlots";

export function moveFrameUp(config: PageConfig, blockId: string): PageConfig {
  return moveSiblingInConfig(config, blockId, -1);
}
