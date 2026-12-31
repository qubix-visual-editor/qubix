import {
  defineBlock as dataBlock,
  coreQubixNodesCatalog,
  createQubixNodeFactory,
  createPageConfigValidatorFromCatalog,
  type CatalogItem,
  type BlockDefinition,
  type InferCatalogBlock,
} from "@qubix-editor/core/catalog";

import type { PageInput } from "./types.js";
import type { FieldDefinitionsMap } from "@qubix-editor/core/schema";
import type { PageConfigWithQubixNodes, QubixNode } from "@qubix-editor/core/validation";

export type Item<C, N extends QubixNode = QubixNode> = CatalogItem<N> & { component: C };

// Keep each block's concrete node type when combining heterogeneous catalogs.
type CatalogEntry = Omit<CatalogItem, "defaultChildren"> & {
  defaultChildren?: (...args: never[]) => QubixNode[];
};

export type BoundItem<C> = CatalogEntry & { component: C };

export function defineBlock<const T extends string, const F extends FieldDefinitionsMap, C>(
  definition: BlockDefinition<T, F> & { component: C },
): ReturnType<typeof dataBlock<T, F>> & { component: C } {
  return { ...dataBlock(definition), component: definition.component };
}

export function defineCatalog<const Items extends readonly BoundItem<unknown>[]>(
  items: Items,
): Items[number][] {
  return [...items];
}

export function mergeQubixNodeCatalogs<
  const Lists extends readonly (readonly BoundItem<unknown>[])[],
>(...lists: Lists): Lists[number][number][] {
  return Array.from(new Map(lists.flat().map((item) => [item.type, item])).values());
}

export function withCatalogComponents<N extends QubixNode, M extends Record<N["type"], unknown>>(
  catalog: readonly CatalogItem<N>[],
  components: M,
): Item<M[N["type"]], N>[] {
  return catalog.map((item) => ({ ...item, component: components[item.type] }));
}

export type Options<C> = {
  catalog: readonly BoundItem<C>[];
  modalComponent?: C;
  actionNames?: string[];
  colorPresets?: readonly string[];
  supportsHeight?: (type: string) => boolean;
  templates?: {
    id: string;
    title: string;
    description?: string;
    previewUrl?: string;
    kind?: "section" | "page";
    blocks: QubixNode[];
  }[];
  providerData?: Record<string, unknown>;
};

type NodeFor<I> = I extends unknown ? InferCatalogBlock<[I]> : never;

export type NodesFor<I extends readonly unknown[]> = NodeFor<I[number]>;

export function prepare<C, const Items extends readonly BoundItem<C>[]>(
  options: Options<C> & { catalog: Items },
): Runtime<C, NodesFor<Items>> {
  type N = NodesFor<Items>;

  const catalog = options.catalog.map(
    ({ component: _component, ...data }) => data,
  ) as CatalogItem<N>[];
  const components = new Map(options.catalog.map((i) => [i.type, i.component]));

  return {
    options,
    components,
    catalog,
    createBlock: createQubixNodeFactory(catalog),
    validateConfig: createPageConfigValidatorFromCatalog({ catalog }),
  };
}

export type Runtime<C, N extends QubixNode = QubixNode> = {
  options: Options<C>;
  components: Map<string, C>;
  catalog: CatalogItem<N>[];
  createBlock: ReturnType<typeof createQubixNodeFactory<N>>;
  validateConfig: ReturnType<typeof createPageConfigValidatorFromCatalog<N>>;
};

// Canvas forwards the typed factories to the editor without invoking them.
export type CanvasRuntime<C> = Pick<Runtime<C>, "options" | "components"> & {
  catalog: readonly CatalogEntry[];
  createBlock: (...args: never[]) => QubixNode;
  validateConfig: (...args: never[]) => unknown;
};

export { coreQubixNodesCatalog };

export type RendererOptions<C, I extends readonly BoundItem<C>[]> = Pick<
  Options<C>,
  "modalComponent" | "providerData"
> & { catalog: I; mode?: PageInput["mode"] };

export type RenderPageOptions = Pick<PageInput, "mode" | "providerData" | "actions">;

export type Renderer<N extends QubixNode, Output> = {
  validateConfig: Runtime<unknown, N>["validateConfig"];
  renderPage: (config: PageConfigWithQubixNodes<N>, options?: RenderPageOptions) => Output;
};
