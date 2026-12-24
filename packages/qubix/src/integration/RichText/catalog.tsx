import { Pilcrow } from "lucide-react";

import { htmlToPlainText } from "./htmlToPlainText";

export const richTextCatalogMeta = {
  type: "richText" as const,
  name: "Rich text",
  description: "Formatted text block",
  layerIcon: <Pilcrow aria-hidden strokeWidth={2} />,
  getLayerName: (block: { props?: { content?: string } }) =>
    htmlToPlainText(String(block.props?.content || "Rich text")).slice(0, 40) || "Rich text",
};
