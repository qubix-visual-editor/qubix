import {
  parseActionNameFromHref as parseRuntimeActionNameFromHref,
  parseModalIdFromHref as parseRuntimeModalIdFromHref,
} from "@/runtime/modalLinkHref";

const EDITOR_MODAL_PREFIX = "#editor-modal:";
const ABOUT_BLANK_PREFIX = "about:blank#editor-modal:";

function decodeModalId(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function parseModalIdFromHref(hrefValue: string): string {
  const href = hrefValue.trim();
  const modalId = parseRuntimeModalIdFromHref(href);

  if (modalId) {
    return modalId;
  }

  if (href.startsWith(EDITOR_MODAL_PREFIX)) {
    return decodeModalId(href.slice(EDITOR_MODAL_PREFIX.length)).trim();
  }

  if (href.startsWith(ABOUT_BLANK_PREFIX)) {
    return decodeModalId(href.slice(ABOUT_BLANK_PREFIX.length)).trim();
  }

  return "";
}

export function parseActionNameFromHref(hrefValue: string): string {
  const actionName = parseRuntimeActionNameFromHref(hrefValue.trim());
  return actionName ?? "";
}
