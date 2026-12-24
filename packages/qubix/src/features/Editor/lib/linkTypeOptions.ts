import { t } from "@qubix-editor/locale";

import type { EditorModalConfig } from "../models/editorPageConfig";

export const URL_LINK_KEY = "url";
export const MODAL_LINK_OPTION_PREFIX = "modal:";
export const ACTION_LINK_OPTION_PREFIX = "action:";

export function buildModalLinkTypeOptionId(modalId: string): string {
  return `${MODAL_LINK_OPTION_PREFIX}${modalId}`;
}

export function buildActionLinkTypeOptionId(actionName: string): string {
  return `${ACTION_LINK_OPTION_PREFIX}${actionName}`;
}

export function parseModalIdFromLinkTypeOptionId(optionId: string): string | undefined {
  if (!optionId.startsWith(MODAL_LINK_OPTION_PREFIX)) {
    return undefined;
  }

  return optionId.slice(MODAL_LINK_OPTION_PREFIX.length).trim();
}

export function parseActionNameFromLinkTypeOptionId(optionId: string): string | undefined {
  if (!optionId.startsWith(ACTION_LINK_OPTION_PREFIX)) {
    return undefined;
  }

  return optionId.slice(ACTION_LINK_OPTION_PREFIX.length).trim();
}

export type LinkTypeOption = {
  id: string;
  title: string;
  textValue: string;
};

export function normalizeActionNames(actionNames: string[] = []): string[] {
  const normalized = actionNames.map((name) => name.trim()).filter((name) => name.length > 0);

  return [...new Set(normalized)];
}

export function buildLinkTypeOptions(
  modals: Record<string, EditorModalConfig>,
  actionNames: string[] = [],
): LinkTypeOption[] {
  const normalizedActionNames = normalizeActionNames(actionNames);

  return [
    {
      id: URL_LINK_KEY,
      title: t("link.urlShort"),
      textValue: t("link.urlFull"),
    },
    ...Object.entries(modals).map(([id, modal]) => {
      const title = modal.title?.trim() || id;
      return {
        id: buildModalLinkTypeOptionId(id),
        title,
        textValue: title,
      };
    }),
    ...normalizedActionNames.map((actionName) => ({
      id: buildActionLinkTypeOptionId(actionName),
      title: `${t("link.eventShort")}: ${actionName}`,
      textValue: `${t("link.eventFull")}: ${actionName}`,
    })),
  ];
}

export function getModalLinkDisplayValue(
  modals: Record<string, EditorModalConfig>,
  modalId: string,
): string {
  if (!modalId) {
    return "";
  }

  return modals[modalId]?.title?.trim() || modalId;
}
