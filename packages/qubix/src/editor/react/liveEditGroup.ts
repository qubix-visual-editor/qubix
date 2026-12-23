const LIVE_EDIT_SELECTOR = [
  "input:not([type=checkbox])",
  "textarea",
  "[contenteditable=true]",
  "[data-inline-input]",
].join(",");

const groups = new WeakMap<Element, symbol>();

export function liveEditGroup() {
  const input = document.activeElement;

  if (!(input instanceof Element) || !input.matches(LIVE_EDIT_SELECTOR)) {
    return undefined;
  }

  const existing = groups.get(input);

  if (existing) {
    return existing;
  }

  const group = Symbol();

  groups.set(input, group);
  return group;
}
