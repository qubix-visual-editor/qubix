import * as z from "zod/mini";

import type { QubixNodeCatalogItem } from "../catalog";
import type {
  QubixActionHandler,
  QubixActionsMap,
  QubixEditorActionConfig,
  QubixRuntimeActionHandlers,
  RuntimeActionContext,
} from "../integration";
import type { ListSearchAdapter } from "../shared/searchAdapters";
import type {
  ModalConfigWithQubixNodes,
  ModalWidth,
  PageConfig,
  PageConfigWithQubixNodes,
  QubixNode,
} from "../validation";
import type { QubixDevice } from "@/integration";
import type { EditorTemplateKind, PreviewTemplate } from "@/shared/editorApiContext";
import type { JSX, ReactNode } from "react";

export type UploadFileHandler = (file: File) => Promise<string>;
export type SupportsHeightFn = (type: string) => boolean;

export type EditorPersistence = {
  getConfig: () => Promise<PageConfig | null>;
  uploadFile: UploadFileHandler;
  onSaveDraft?: (config: PageConfig) => Promise<void>;
  onPublish?: (config: PageConfig) => Promise<void>;
};

export type NormalizedEditorPersistence = EditorPersistence;

export type RenderModalParams = {
  isOpen: boolean;
  modalId: string | null;
  onClose: () => void;
  mode: QubixDevice;
  blocks: QubixNode[];
  content: ReactNode;
  width: ModalWidth;
};

export type ValidateConfigInput<Node extends QubixNode = QubixNode> = {
  version?: string;
  blocks: Node[];
  modals?: PageConfigWithQubixNodes<Node>["modals"];
};

export type ValidateConfigFn<Node extends QubixNode = QubixNode> = (
  pageConfig: ValidateConfigInput<Node>,
) => z.core.util.SafeParseResult<PageConfigWithQubixNodes<Node>>;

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

export type CreateEditorFromCatalogParams<
  Node extends QubixNode = QubixNode,
  TData extends QubixProviderData = QubixProviderData,
> = {
  catalog?: QubixNodeCatalogItem<Node>[];
  catalogGroups?: QubixCatalogGroup<Node>[];
  listSearchAdapters?: ListSearchAdapter[];
  providerData?: TData;
  actionNames?: string[];
  renderModal?: (params: RenderModalParams) => ReactNode;
  supportsHeight?: SupportsHeightFn;
  colorPresets?: readonly string[];
  templates?: CatalogTemplate<Node>[];
};

export type RenderEditorFromCatalogParams<TData extends QubixProviderData = QubixProviderData> = {
  persistence: EditorPersistence;
  providerData?: TData;
  renderModal?: (params: RenderModalParams) => ReactNode;
  renderLoading?: () => ReactNode;
  renderError?: (error: unknown) => ReactNode;
};

export type RenderEditorFromCatalog<TData extends QubixProviderData = QubixProviderData> = (
  params: RenderEditorFromCatalogParams<TData>,
) => JSX.Element;

export type PublicEditorRuntimeFromCatalog<
  Node extends QubixNode = QubixNode,
  TData extends QubixProviderData = QubixProviderData,
> = {
  renderEditor: RenderEditorFromCatalog<TData>;
  validateConfig: ValidateConfigFn<Node>;
};

export type CreateRendererFromCatalogParams<Node extends QubixNode = QubixNode> = {
  catalog: QubixNodeCatalogItem<Node>[];
  mode?: QubixDevice;
  className?: string;
  renderModal?: (params: RenderRendererModalParams<Node>) => ReactNode;
};

export type RenderPageFromCatalogParams<TData extends QubixProviderData = QubixProviderData> = {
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

export type RenderRendererModalParams<Node extends QubixNode = QubixNode> = {
  isOpen: boolean;
  modalId: string | null;
  onClose: () => void;
  mode: QubixDevice;
  blocks: Node[];
  content: ReactNode;
  modals: Record<string, ModalConfigWithQubixNodes<Node>>;
};

export type PublicPageRuntimeFromCatalog<
  Node extends QubixNode = QubixNode,
  TData extends QubixProviderData = QubixProviderData,
> = {
  renderPage: RenderPageFromCatalog<Node, TData>;
  validateConfig: ValidateConfigFn<Node>;
};

export type CatalogTemplate<Node extends QubixNode = QubixNode> = Omit<
  PreviewTemplate<Node>,
  "kind"
> & {
  kind?: EditorTemplateKind;
};
