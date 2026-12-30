import type { QubixNodeCatalogItem } from "./blockCatalog";
import type { ValidateConfigFn } from "../catalog/validate";
import type {
  QubixActionHandler,
  QubixActionsMap,
  QubixEditorActionConfig,
  QubixRuntimeActionHandlers,
  RuntimeActionContext,
} from "../integration";
import type { ListSearchAdapter } from "../shared/searchAdapters";
import type { ModalConfigWithQubixNodes, PageConfigWithQubixNodes, QubixNode } from "../validation";
import type { QubixDevice } from "@/integration";
import type { JSX, ReactNode } from "react";

export type UploadFileHandler = (file: File) => Promise<string>;

export type SupportsHeightFn = (type: string) => boolean;

export type { ValidateConfigFn, ValidateConfigInput } from "../catalog/validate";

export type QubixProviderData = Record<string, unknown>;

export type {
  QubixActionHandler,
  QubixActionsMap,
  QubixEditorActionConfig,
  QubixRuntimeActionHandlers,
  RuntimeActionContext,
};

export type QubixCatalogGroup<Node extends QubixNode = QubixNode> = {
  title: string;
  catalog: QubixNodeCatalogItem<Node>[];
};

export type RenderModalParams<Node extends QubixNode = QubixNode> = {
  isOpen: boolean;
  modalId: string | null;
  onClose: () => void;
  mode: QubixDevice;
  blocks: Node[];
  content: ReactNode;
  modals: Record<string, ModalConfigWithQubixNodes<Node>>;
};

export type CreateEditorFromCatalogParams<
  Node extends QubixNode = QubixNode,
  TData extends QubixProviderData = QubixProviderData,
> = {
  catalog?: QubixNodeCatalogItem<Node>[];
  catalogGroups?: QubixCatalogGroup<Node>[];
  listSearchAdapters?: ListSearchAdapter[];
  providerData?: TData;
  actionNames?: string[];
  renderModal?: (params: RenderModalParams<Node>) => ReactNode;
  supportsHeight?: SupportsHeightFn;
  colorPresets?: readonly string[];
  templates?: CatalogTemplate<Node>[];
};

export type CreateRendererFromCatalogParams<Node extends QubixNode = QubixNode> = {
  catalog: QubixNodeCatalogItem<Node>[];
  mode?: QubixDevice;
  className?: string;
  renderModal?: (params: RenderModalParams<Node>) => ReactNode;
};

export type RenderPageFromCatalogParams<TData extends QubixProviderData = QubixProviderData> = {
  /** Internal editor canvas scope. Hosts should omit this. */
  nodeScope?: string;
  mode?: QubixDevice;
  providerData?: TData;
  actions?: QubixActionsMap;
};

export type RenderPageFromCatalog<
  Node extends QubixNode = QubixNode,
  TData extends QubixProviderData = QubixProviderData,
> = (
  pageConfig: PageConfigWithQubixNodes<Node>,
  params?: RenderPageFromCatalogParams<TData>,
) => JSX.Element | null;

export type RenderRendererModalParams<Node extends QubixNode = QubixNode> = RenderModalParams<Node>;

export type PublicPageRuntimeFromCatalog<
  Node extends QubixNode = QubixNode,
  TData extends QubixProviderData = QubixProviderData,
> = {
  renderPage: RenderPageFromCatalog<Node, TData>;
  validateConfig: ValidateConfigFn<Node>;
};

export type CatalogTemplateKind = "section" | "page";

export type CatalogTemplate<Node extends QubixNode = QubixNode> = {
  id: string;
  title: string;
  description?: string;
  kind?: CatalogTemplateKind;
  previewUrl?: string;
  blocks: Node[];
};
