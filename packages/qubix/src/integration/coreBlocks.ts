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
    ai: {
      usage: "Group related blocks into a row, column or grid.",
      capabilities: ["Nested blocks", "Flex and grid layout", "Optional link"],
      guidelines: ["Use direction for flex layouts. Set layoutType to grid for columns."],
    },
    props: boxCatalogProps,
    defaultChildren: () => [],
  }),
  defineBlock({
    type: "text",
    name: "Text",
    description: "Basic text block",
    ai: {
      usage: "Use for plain text such as headings, captions and short labels.",
      capabilities: ["Plain text", "Text alignment", "Text color"],
      fields: { text: "Plain text. Use richText for inline formatting or links." },
    },
    props: textCatalogProps,
  }),
  defineBlock({
    type: "richText",
    name: "Rich text",
    description: "Formatted text block",
    ai: {
      usage: "Use for formatted copy and collaborative typing.",
      capabilities: ["Headings", "Inline formatting", "Links", "Lists", "Tables"],
      fields: { content: "Sanitized HTML. Use type_text for incremental plain text insertion." },
    },
    props: richTextCatalogProps,
  }),
  defineBlock({
    type: "image",
    name: "Image",
    description: "Image block with optional link",
    ai: {
      usage: "Show one image with optional navigation.",
      capabilities: ["Responsive image sources", "Object fit", "Optional link"],
      fields: { url: "Image source per device, optionally with its aspect ratio." },
    },
    props: imageCatalogProps,
  }),
]);

export type CoreQubixNode = InferCatalogBlock<typeof coreQubixNodesCatalog>;
