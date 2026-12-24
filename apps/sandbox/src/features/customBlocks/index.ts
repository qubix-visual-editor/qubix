import { coreQubixNodesCatalog, type CoreQubixNode } from "@qubix-editor/editor/catalog";
import type { QubixCatalogGroup, QubixNodeCatalogItem } from "@qubix-editor/editor/editor";
import { Box, Image, RichText, Text } from "@qubix-editor/editor/integration";
import { mergeQubixNodeCatalogs, withCatalogComponents } from "@qubix-editor/editor/runtime";
import type { InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";
import type { QubixNode } from "@qubix-editor/editor/validation";

import { customQubixNodesCatalog } from "./customBlocks.catalog";
import { appRichTextCatalogProps, appTextCatalogProps } from "./textCatalogOverride";
import type { CustomQubixNode } from "./types";

export type AppTextProps = InferPropsFromFieldDefinitions<typeof appTextCatalogProps>;
export type AppRichTextProps = InferPropsFromFieldDefinitions<typeof appRichTextCatalogProps>;

export type AppQubixNode =
  | Exclude<CoreQubixNode, QubixNode<"text"> | QubixNode<"richText">>
  | QubixNode<"text", AppTextProps>
  | QubixNode<"richText", AppRichTextProps>
  | CustomQubixNode;

const basicCatalog = [
  ...withCatalogComponents(
    coreQubixNodesCatalog,
    {
      box: Box,
      text: Text,
      richText: RichText,
      image: Image,
    },
    {
      text: { props: appTextCatalogProps },
      richText: { props: appRichTextCatalogProps },
    },
  ),
];

export const appQubixNodesCatalogGroups = [
  { title: "Basic", catalog: basicCatalog },
  {
    title: "Custom",
    catalog: customQubixNodesCatalog,
  },
] as unknown as QubixCatalogGroup<AppQubixNode>[];

export const appQubixNodesCatalog = mergeQubixNodeCatalogs(
  ...appQubixNodesCatalogGroups.map((group) => group.catalog),
) as unknown as QubixNodeCatalogItem<AppQubixNode>[];

export { demoPageConfig, emptyPageConfig } from "./demoPageConfig";
export { customQubixNodesCatalog } from "./customBlocks.catalog";
export type { CustomQubixNode, CustomQubixNodeType } from "./types";
