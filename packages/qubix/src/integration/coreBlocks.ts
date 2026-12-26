import {
  catalogPlaceholderComponent,
  defineBlock,
  defineCatalog,
  type InferCatalogBlock,
} from "../runtime/blockCatalog";

import { boxCatalogMeta } from "./Box/catalog";
import { boxCatalogProps } from "./Box/types";
import { imageCatalogMeta } from "./Image/catalog";
import { imageCatalogProps } from "./Image/types";
import { richTextCatalogMeta } from "./RichText/catalog";
import { richTextCatalogProps } from "./RichText/types";
import { textCatalogMeta } from "./Text/catalog";
import { textCatalogProps } from "./Text/types";

export const coreQubixNodesCatalog = defineCatalog([
  defineBlock({
    type: "box",
    name: boxCatalogMeta.name,
    description: boxCatalogMeta.description,
    layerIcon: boxCatalogMeta.layerIcon,
    component: catalogPlaceholderComponent,
    props: boxCatalogProps,
    defaultChildren: () => [],
  }),
  defineBlock({
    type: "text",
    name: textCatalogMeta.name,
    description: textCatalogMeta.description,
    layerIcon: textCatalogMeta.layerIcon,
    getLayerName: textCatalogMeta.getLayerName,
    component: catalogPlaceholderComponent,
    props: textCatalogProps,
  }),
  defineBlock({
    type: "richText",
    name: richTextCatalogMeta.name,
    description: richTextCatalogMeta.description,
    layerIcon: richTextCatalogMeta.layerIcon,
    getLayerName: richTextCatalogMeta.getLayerName,
    component: catalogPlaceholderComponent,
    props: richTextCatalogProps,
  }),
  defineBlock({
    type: "image",
    name: imageCatalogMeta.name,
    description: imageCatalogMeta.description,
    layerIcon: imageCatalogMeta.layerIcon,
    component: catalogPlaceholderComponent,
    props: imageCatalogProps,
  }),
]);

export type CoreQubixNode = InferCatalogBlock<typeof coreQubixNodesCatalog>;
