import type {
  CreateEditorFromCatalogParams,
  CreateRendererFromCatalogParams,
  QubixCatalogGroup,
  RenderModalParams,
  RenderPageFromCatalogParams,
  UploadFileHandler,
  ValidateConfigFn,
} from "../runtime/publicCatalogTypes";
import type { PageConfig, PageConfigWithQubixNodes, QubixNode } from "../validation";
import type { ReactNode } from "react";

export type EditorPersistenceHandlers<Config = PageConfig> = {
  uploadFile?: UploadFileHandler;
  onSaveDraft?: (config: Config) => Promise<void>;
  onPublish?: (config: Config) => Promise<void>;
};

export type QubixEditorProviderProps<
  Node extends QubixNode = QubixNode,
  Data extends Record<string, unknown> = Record<string, unknown>,
> = Omit<CreateEditorFromCatalogParams<Node, Data>, "renderModal" | "catalog" | "catalogGroups"> & {
  catalog: CreateRendererFromCatalogParams<Node>["catalog"];
  validateConfig: ValidateConfigFn<Node>;
  catalogGroups?: QubixCatalogGroup<Node>[];
  pageConfig: PageConfigWithQubixNodes<Node>;
  onChange?: (config: PageConfigWithQubixNodes<Node>) => void;
  persistence?: EditorPersistenceHandlers<PageConfigWithQubixNodes<Node>>;
  mode?: RenderPageFromCatalogParams<Data>["mode"];
  actions?: RenderPageFromCatalogParams<Data>["actions"];
  className?: CreateRendererFromCatalogParams<Node>["className"];
  renderModal?: (params: RenderModalParams<Node>) => ReactNode;
  children?: ReactNode;
};

export type EditorTab = "layers" | "components" | "modals" | "variables" | "json" | "edit";

export type UseEditorOptions = {
  collaboration?: (api: import("./collaboration").CollaborationApi) => ReactNode;
  /** Inspector only. Defaults to ["box"]. */
  styleBlockTypes?: readonly string[];
  placement?: "top-right" | "top-left";
  draggable?: boolean;
  defaultTab?: EditorTab;
  defaultActive?: boolean;
  active?: boolean;
  onActiveChange?: (active: boolean) => void;
};

export type EditorProviderProps<
  Node extends QubixNode = QubixNode,
  Data extends Record<string, unknown> = Record<string, unknown>,
> = {
  config: PageConfigWithQubixNodes<Node>;
  onChange: (config: PageConfigWithQubixNodes<Node>) => void;
  persistence?: EditorPersistenceHandlers<PageConfigWithQubixNodes<Node>>;
  providerData?: Data;
  actions?: RenderPageFromCatalogParams<Data>["actions"];
  mode?: RenderPageFromCatalogParams<Data>["mode"];
  className?: string;
  children?: ReactNode;
};

export type EditorControlsProps = UseEditorOptions;
