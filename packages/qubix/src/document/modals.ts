import { generateModalId } from "../shared/ids";

import { addModal } from "./canvas";

import type { PageConfig } from "../validation";

export function createModal(config: PageConfig, title = "Modal") {
  return addModal(config, generateModalId(config.modals ?? {}), title);
}
