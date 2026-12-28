import { createElement } from "react";
import { WebsiteModalHost } from "./WebsiteModalHost";
import { coreQubixNodesCatalog } from "@qubix-editor/editor/catalog";
import { Box, Image, RichText, Text } from "@qubix-editor/editor/integration";
import {
  createQubix,
  withCatalogComponents,
  type QubixCatalogGroup,
} from "@qubix-editor/editor/runtime";

import { tabsQubixNodesCatalog } from "../../blocks/Tabs";
import { shadcnCatalogGroups } from "../../blocks/shadcn";

import { websiteQubixNodesCatalog } from "./catalog";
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

export const websiteCatalogGroups = [
  { title: "Basic", catalog: basicCatalog },
  { title: "Custom", catalog: websiteQubixNodesCatalog },
  ...shadcnCatalogGroups,
] as QubixCatalogGroup<WebsiteAppQubixNode>[];

export const qubix = createQubix<WebsiteAppQubixNode>({
  catalogGroups: websiteCatalogGroups,
  renderModal: (params) => createElement(WebsiteModalHost, { ...params, key: "website-modal" }),
  actionNames: ["launchDemo"],
  loadEditorOptions: () => import("./websiteEditor").then((module) => module.options),
});
