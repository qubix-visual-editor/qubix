import { coreQubixNodesCatalog } from "@qubix-editor/editor/catalog";
import { createEditorFromCatalog, type QubixCatalogGroup } from "@qubix-editor/editor/editor";
import { Box, Image, RichText, Text } from "@qubix-editor/editor/integration";
import {
  createRendererFromCatalog,
  withCatalogComponents,
  type QubixNodeCatalogItem,
} from "@qubix-editor/editor/runtime";

import { tabsQubixNodesCatalog } from "../../blocks/Tabs";
import { shadcnCatalogGroups, shadcnQubixNodesCatalog } from "../../blocks/shadcn";

import { websiteQubixNodesCatalog } from "./catalog";
import { npmSearchAdapter } from "./npmSearchAdapter";
import type { WebsiteAppQubixNode } from "./types";

const basicCatalog = [
  ...withCatalogComponents(coreQubixNodesCatalog, {
    box: Box,
    text: Text,
    richText: RichText,
    image: Image,
  }),
  ...tabsQubixNodesCatalog,
];

export const fullWebsiteCatalog = [
  ...basicCatalog,
  ...websiteQubixNodesCatalog,
  ...shadcnQubixNodesCatalog,
] as unknown as QubixNodeCatalogItem<WebsiteAppQubixNode>[];

export const websiteCatalogGroups = [
  { title: "Basic", catalog: basicCatalog },
  { title: "Custom", catalog: websiteQubixNodesCatalog },
  ...shadcnCatalogGroups,
] as unknown as QubixCatalogGroup<WebsiteAppQubixNode>[];

export const { renderPage, validateConfig: validateWebsitePageConfig } =
  createRendererFromCatalog<WebsiteAppQubixNode>({
    // Catalog is assembled from mixed package entrypoints; widen for createRenderer generics.
    catalog: fullWebsiteCatalog as never,
    className: "",
  });

export const { renderEditor, validateConfig: validateWebsiteEditorConfig } =
  createEditorFromCatalog<WebsiteAppQubixNode>({
    catalogGroups: websiteCatalogGroups,
    listSearchAdapters: [npmSearchAdapter],
  });
