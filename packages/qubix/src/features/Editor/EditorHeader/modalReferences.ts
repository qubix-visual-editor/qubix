import { type QubixNode } from "@/validation";

import { parseModalIdFromHref } from "../lib/modalLinkHref";
import { type EditorPageConfig } from "../models/editorPageConfig";

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return value != null && typeof value === "object";
}

function getTextFromProps(props: QubixNode["props"]): string | undefined {
  const text = (props as { text?: unknown }).text;
  return typeof text === "string" ? text : undefined;
}

function getButtonHrefFromProps(props: QubixNode["props"]): string | undefined {
  const link = (props as { link?: unknown }).link;

  if (!isObjectRecord(link)) {
    return undefined;
  }

  return typeof link.href === "string" ? link.href : undefined;
}

function countModalReferencesInText(text: string | undefined, modalId: string): number {
  if (!text) {
    return 0;
  }

  const hrefRegex = /(?:modal:\/\/|about:blank#editor-modal:)([\w-]+)/gi;
  let references = 0;

  for (const match of text.matchAll(hrefRegex)) {
    if (match[1] === modalId) {
      references += 1;
    }
  }

  return references;
}

function countModalReferencesInButtonHref(href: string | undefined, modalId: string): number {
  if (!href) {
    return 0;
  }

  return parseModalIdFromHref(href) === modalId ? 1 : 0;
}

function countModalReferencesInBlocks(blocks: QubixNode<string>[], modalId: string): number {
  return blocks.reduce((total, block) => {
    let blockReferences = 0;

    if (block.type === "text") {
      blockReferences += countModalReferencesInText(getTextFromProps(block.props), modalId);
    }

    if (block.type === "button") {
      blockReferences += countModalReferencesInButtonHref(
        getButtonHrefFromProps(block.props),
        modalId,
      );
    }

    const nestedChildren = Array.isArray(block.children)
      ? countModalReferencesInBlocks(block.children, modalId)
      : 0;

    return total + blockReferences + nestedChildren;
  }, 0);
}

export function countModalReferences(config: EditorPageConfig, modalId: string): number {
  const rootReferences = countModalReferencesInBlocks(config.blocks, modalId);
  const modalsReferences = Object.values(config.modals).reduce((total, modalConfig) => {
    return total + countModalReferencesInBlocks(modalConfig.blocks, modalId);
  }, 0);

  return rootReferences + modalsReferences;
}
