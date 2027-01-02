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

import { Box, Image, Text, RichText } from "./integration.js";
import { makePage } from "./page.js";

import type { BlockComponent as Component } from "./context.js";
import type { PageComponent } from "./page.js";
import type { PageInput } from "@qubix-editor/core/adapter";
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
}: RendererOptions<Component, I>): Renderer<
  NodesFor<I>,
  { component: PageComponent; props: PageInput }
> {
  const runtime = prepare<Component, I>(options);
  const Page = makePage(runtime);

  return {
    validateConfig: runtime.validateConfig,
    renderPage: (config, params) => ({ component: Page, props: { mode, ...params, config } }),
  };
}
