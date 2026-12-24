import { Image as ImageIcon } from "lucide-react";

export const imageCatalogMeta = {
  type: "image" as const,
  name: "Image",
  description: "Image block with optional link",
  layerIcon: <ImageIcon aria-hidden strokeWidth={2} />,
};
