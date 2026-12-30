import { parseActionNameFromHref, parseModalIdFromHref } from "./modalLinkHref";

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

export type LinkInputType = "url" | "modal" | "action";

export function linkTypeOptions(href: string, modals: ModalTitleMap, actions: string[] = []) {
  const selectedModalId = parseModalIdFromHref(href);
  const selectedActionName = parseActionNameFromHref(href);
  const isModalSelected = selectedModalId.length > 0;
  const isActionSelected = selectedActionName.length > 0;
  const selectedType: LinkInputType = isModalSelected
    ? "modal"
    : isActionSelected
      ? "action"
      : "url";
  const actionNames = normalizeActionNames(actions);
  const modalOptions = Object.entries(modals).map(([id, modal]) => ({
    id,
    title: modal.title?.trim() || id,
  }));
  const hasModalOptions = modalOptions.length > 0;
  const hasActionOptions = actionNames.length > 0;
  const firstModalId = modalOptions[0]?.id;
  const firstActionName = actionNames[0];

  return {
    selectedModalId,
    selectedActionName,
    isModalSelected,
    isActionSelected,
    selectedType,
    actionNames,
    modalOptions,
    hasModalOptions,
    hasActionOptions,
    firstModalId,
    firstActionName,
  };
}
