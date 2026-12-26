import type { QubixNode } from "../../../validation";

type NamedCatalog = {
  resolvedCatalog: readonly {
    type: string;
    editor?: { name?: string; getLayerName?: (node: QubixNode) => string };
  }[];
};

export function blockName(environment: NamedCatalog, block: QubixNode) {
  const item = environment.resolvedCatalog.find(({ type }) => type === block.type);

  return (
    block.layerTitle || item?.editor?.getLayerName?.(block) || item?.editor?.name || block.type
  );
}
