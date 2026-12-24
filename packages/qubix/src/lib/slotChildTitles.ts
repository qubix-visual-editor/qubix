import type { QubixNode } from "@/validation";

export type SlotCatalogMetadata = {
  /**
   * Prefix for fallback title of child slots.
   * Used for layerTitle and names like "Panel 1", "Tab 2", "Slide 3".
   */
  titlePrefix: string;
};

let slotMetadataByType: Partial<Record<QubixNode["type"], SlotCatalogMetadata>> = {};

export function configureSlotMetadataFromCatalog(
  metadataByType: Partial<Record<QubixNode["type"], SlotCatalogMetadata>>,
): void {
  slotMetadataByType = metadataByType;
}

export function getSlotCatalogMetadata(
  blockType: QubixNode["type"],
): SlotCatalogMetadata | undefined {
  return slotMetadataByType[blockType];
}

export function getSlotChildTitlePrefix(blockType: QubixNode["type"]): string | undefined {
  return slotMetadataByType[blockType]?.titlePrefix;
}

export function getSlotChildTitle(
  child: QubixNode,
  index: number,
  parentType: QubixNode["type"],
): string {
  if (child.layerTitle) {
    return child.layerTitle;
  }

  const prefix = getSlotChildTitlePrefix(parentType);

  return prefix ? `${prefix} ${index + 1}` : `Slot ${index + 1}`;
}
