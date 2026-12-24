export function isValidLinkHref(href: string): boolean {
  const value = href.trim();

  if (!value) {
    return true;
  }

  return /^(mailto:|tel:|https?:|\/\/|\/|#)/i.test(value);
}
