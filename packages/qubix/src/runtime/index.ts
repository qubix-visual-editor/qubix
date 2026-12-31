import "../integration/theme/qubix-blocks.css";

export * from "./blockCatalog";

export { coreQubixNodesCatalog, type CoreQubixNode } from "../integration/coreBlocks";

export * from "./modalLinkHref";

export { createRendererFromCatalog } from "./createRendererFromCatalog";

export { createPageConfigValidatorFromCatalog } from "./validatePageConfigFromCatalog";

export type {
  CreateRendererFromCatalogParams,
  RenderPageFromCatalogParams,
  RenderModalParams,
  RenderRendererModalParams,
  SupportsHeightFn,
  UploadFileHandler,
  QubixCatalogGroup,
  CatalogTemplate,
  QubixActionHandler,
  QubixActionsMap,
  QubixEditorActionConfig,
  QubixProviderData,
  QubixRuntimeActionHandlers,
  RuntimeActionContext,
} from "./publicCatalogTypes";

export {
  createQubix,
  type CreateQubixOptions,
  type Qubix,
  type QubixPageProps,
  type QubixEditorProps,
  type LazyEditorOptions,
} from "./createQubix";

export type { CollaborationApi, CollaborationBinding } from "../editor/collaboration";

import { Box, Text, Image, RichText } from "../integration";
import { coreQubixNodesCatalog } from "../integration/coreBlocks";

import { withCatalogComponents } from "./blockCatalog";

export const builtInCatalog = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box,
  text: Text,
  image: Image,
  richText: RichText,
});
