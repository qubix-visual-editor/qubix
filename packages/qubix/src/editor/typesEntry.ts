import type { CreateEditorFromCatalogResult } from "./createEditorFromCatalog";
import type { CreateEditorFromCatalogParams } from "../runtime/publicCatalogTypes";
import type { QubixNode } from "../validation";

export type {
  CreateEditorFromCatalogParams,
  QubixCatalogGroup,
  SupportsHeightFn,
  UploadFileHandler,
  ValidateConfigFn,
  ValidateConfigInput,
  CatalogTemplate,
  RenderModalParams,
} from "../runtime/publicCatalogTypes";

export type { QubixNodeCatalogItem, CreateQubixNodeFromCatalog } from "../runtime/blockCatalog";

export type { SlotCatalogMetadata } from "../lib/slotChildTitles";

export type {
  ListSearchAdapter,
  ListSearchAdapterRegistryEntry,
  ListSearchContextOption,
  ListSearchParams,
} from "../shared/searchAdapters";

export type { CreateEditorFromCatalogResult } from "./createEditorFromCatalog";

export type {
  EditorControlsProps,
  EditorProviderProps,
  EditorPersistenceHandlers,
  EditorTab,
  UseEditorOptions,
} from "./types";

export { LIST_SEARCH_REFRESH_CONTEXT, registerListSearchAdapter } from "../shared/searchAdapters";

export { useEditor } from "./useEditor";

export declare function createEditorFromCatalog<
  Node extends QubixNode = QubixNode,
  TData extends Record<string, unknown> = Record<string, unknown>,
>(params: CreateEditorFromCatalogParams<Node, TData>): CreateEditorFromCatalogResult<Node, TData>;
