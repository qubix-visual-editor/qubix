import type {
  CreateEditorFromCatalogParams,
  PublicEditorRuntimeFromCatalog,
} from "../runtime/publicCatalogTypes";
import type { QubixNode } from "../validation";

export type {
  CreateEditorFromCatalogParams,
  PublicEditorRuntimeFromCatalog,
  QubixCatalogGroup,
  RenderEditorFromCatalog,
  RenderEditorFromCatalogParams,
  RenderModalParams,
  SupportsHeightFn,
  UploadFileHandler,
  ValidateConfigFn,
  ValidateConfigInput,
} from "../runtime/publicCatalogTypes";

export type { QubixNodeCatalogItem, CreateQubixNodeFromCatalog } from "../catalog";
export type { SlotCatalogMetadata } from "../lib/slotChildTitles";
export type {
  ListSearchAdapter,
  ListSearchAdapterRegistryEntry,
  ListSearchContextOption,
  ListSearchParams,
} from "../shared/searchAdapters";

export { LIST_SEARCH_REFRESH_CONTEXT, registerListSearchAdapter } from "../shared/searchAdapters";
export { EditableRichText } from "../features/Editor/RichTextEditing";

export declare function createEditorFromCatalog<Node extends QubixNode = QubixNode>(
  params: CreateEditorFromCatalogParams<Node>,
): PublicEditorRuntimeFromCatalog<Node>;
