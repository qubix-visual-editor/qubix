import { defineBlock, defineCatalog, type InferCatalogBlock } from "../catalog/blockCatalog";

import { boxCatalogProps } from "./Box/types";
import { imageCatalogProps } from "./Image/types";
import { richTextCatalogProps } from "./RichText/types";
import { textCatalogProps } from "./Text/types";

export const coreQubixNodesCatalog = defineCatalog([
  defineBlock({
    type: "box",
    name: "Box",
    description: "Layout container with optional link",
    props: boxCatalogProps,
    defaultChildren: () => [],
  }),
  defineBlock({
    type: "text",
    name: "Text",
    description: "Basic text block",
    props: textCatalogProps,
  }),
  defineBlock({
    type: "richText",
    name: "Rich text",
    description: "Formatted text block",
    props: richTextCatalogProps,
  }),
  defineBlock({
    type: "image",
    name: "Image",
    description: "Image block with optional link",
    props: imageCatalogProps,
  }),
]);

export type CoreQubixNode = InferCatalogBlock<typeof coreQubixNodesCatalog>;
