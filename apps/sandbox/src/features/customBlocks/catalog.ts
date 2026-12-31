import type { InferCatalogBlock } from "@qubix-editor/editor/catalog";
import { Box, Image, RichText, Text } from "@qubix-editor/editor/integration";
import { withCatalogComponents, type QubixCatalogGroup } from "@qubix-editor/editor/runtime";

import { customQubixNodesCatalog } from "./customBlocks.catalog";
import { basicDefinitions } from "./textCatalogOverride";
import type { CustomQubixNode } from "./types";

type BasicNode = InferCatalogBlock<typeof basicDefinitions>;

export type AppTextProps = Extract<BasicNode, { type: "text" }>["props"];

export type AppRichTextProps = Extract<BasicNode, { type: "richText" }>["props"];

export type AppQubixNode = BasicNode | CustomQubixNode;

const basicCatalog = withCatalogComponents(basicDefinitions, {
  box: Box,
  text: Text,
  richText: RichText,
  image: Image,
});

export const appQubixNodesCatalogGroups = [
  { title: "Basic", catalog: basicCatalog },
  {
    title: "Custom",
    catalog: customQubixNodesCatalog,
  },
] as QubixCatalogGroup<AppQubixNode>[];

export const appQubixNodesCatalog = appQubixNodesCatalogGroups.flatMap((group) => group.catalog);
