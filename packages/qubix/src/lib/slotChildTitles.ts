export type SlotCatalogMetadata = {
  /**
   * Prefix for fallback title of child slots.
   * Used for layerTitle and names like "Panel 1", "Tab 2", "Slide 3".
   */
  titlePrefix: string;
};

export function slotTitles(
  catalog: readonly { type: string; editor?: { slot?: SlotCatalogMetadata } }[],
) {
  const titles = new Map<string, string>();

  for (const item of catalog) {
    if (item.editor?.slot) titles.set(item.type, item.editor.slot.titlePrefix);
  }

  return titles;
}
