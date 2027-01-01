import {
  prepare,
  coreQubixNodesCatalog,
  withCatalogComponents,
  type Item,
  type BoundItem,
  type NodesFor,
  type Renderer,
  type RendererOptions,
} from "@qubix-editor/core/adapter";
import { h, type Component, type VNode } from "vue";

import { Box, Image, Text, RichText } from "./integration.js";
import { makePage } from "./page.js";

import type { CoreQubixNode } from "@qubix-editor/core/catalog";

export {
  defineBlock,
  defineCatalog,
  mergeQubixNodeCatalogs,
  withCatalogComponents,
  coreQubixNodesCatalog,
} from "@qubix-editor/core/adapter";

export const builtInCatalog: Item<Component, CoreQubixNode>[] = withCatalogComponents(
  coreQubixNodesCatalog,
  { box: Box, text: Text, image: Image, richText: RichText },
);

export function createRendererFromCatalog<const I extends readonly BoundItem<Component>[]>({
  mode,
  ...options
}: RendererOptions<Component, I>): Renderer<NodesFor<I>, VNode> {
  const runtime = prepare<Component, I>(options);
  const Page = makePage(runtime);

  return {
    validateConfig: runtime.validateConfig,
    renderPage: (config, params) => h(Page, { mode, ...params, config }),
  };
}
