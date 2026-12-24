import {
  catalogPlaceholderComponent,
  defineQubixNodes,
  type QubixNodeCatalogItem,
} from "../runtime/blockCatalog";
import { type QubixNode } from "../validation";

import { boxCatalogMeta } from "./Box/catalog";
import { boxCatalogProps, type BoxProps } from "./Box/types";
import { imageCatalogMeta } from "./Image/catalog";
import { imageCatalogProps, type ImageProps } from "./Image/types";
import { richTextCatalogMeta } from "./RichText/catalog";
import { richTextCatalogProps, type RichTextProps } from "./RichText/types";
import { textCatalogMeta } from "./Text/catalog";
import { textCatalogProps, type TextProps } from "./Text/types";

export type CoreQubixNode =
  | QubixNode<"box", BoxProps>
  | QubixNode<"text", TextProps>
  | QubixNode<"richText", RichTextProps>
  | QubixNode<"image", ImageProps>;

export const coreQubixNodesCatalog = defineQubixNodes({
  box: {
    name: boxCatalogMeta.name,
    description: boxCatalogMeta.description,
    layerIcon: boxCatalogMeta.layerIcon,
    component: catalogPlaceholderComponent,
    props: boxCatalogProps,
    defaultChildren: () => [],
  },
  text: {
    name: textCatalogMeta.name,
    description: textCatalogMeta.description,
    layerIcon: textCatalogMeta.layerIcon,
    getLayerName: textCatalogMeta.getLayerName,
    component: catalogPlaceholderComponent,
    props: textCatalogProps,
  },
  richText: {
    name: richTextCatalogMeta.name,
    description: richTextCatalogMeta.description,
    layerIcon: richTextCatalogMeta.layerIcon,
    getLayerName: richTextCatalogMeta.getLayerName,
    component: catalogPlaceholderComponent,
    props: richTextCatalogProps,
  },
  image: {
    name: imageCatalogMeta.name,
    description: imageCatalogMeta.description,
    layerIcon: imageCatalogMeta.layerIcon,
    component: catalogPlaceholderComponent,
    props: imageCatalogProps,
  },
}) as QubixNodeCatalogItem<CoreQubixNode>[];
