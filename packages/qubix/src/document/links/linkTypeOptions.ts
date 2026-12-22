export type ModalTitleMap = Record<string, { title?: string }>;

export function normalizeActionNames(actionNames: string[] = []): string[] {
  const normalized = actionNames.map((name) => name.trim()).filter((name) => name.length > 0);

  return [...new Set(normalized)];
}

export function getModalLinkDisplayValue(modals: ModalTitleMap, modalId: string): string {
  if (!modalId) {
    return "";
  }

  return modals[modalId]?.title?.trim() || modalId;
}
