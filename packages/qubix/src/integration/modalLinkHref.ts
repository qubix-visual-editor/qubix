const MODAL_LINK_PREFIX = "modal://";
const ACTION_LINK_PREFIX = "action://";

function parsePrefixedValueFromHref(href: string | undefined, prefix: string): string | undefined {
  const normalizedHref = (href ?? "").trim();

  if (!normalizedHref.toLowerCase().startsWith(prefix)) {
    return undefined;
  }

  return normalizedHref.slice(prefix.length).trim();
}

export function parseModalIdFromHref(href: string | undefined): string | undefined {
  return parsePrefixedValueFromHref(href, MODAL_LINK_PREFIX);
}

export function parseActionNameFromHref(href: string | undefined): string | undefined {
  return parsePrefixedValueFromHref(href, ACTION_LINK_PREFIX);
}
