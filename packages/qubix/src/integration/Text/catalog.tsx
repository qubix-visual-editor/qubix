import { Type } from "lucide-react";

export const textCatalogMeta = {
  type: "text" as const,
  name: "Text",
  description: "Basic text block",
  layerIcon: <Type aria-hidden strokeWidth={2} />,
  getLayerName: (block: { props?: { text?: string } }) =>
    String(block.props?.text || "Text").slice(0, 40),
};
