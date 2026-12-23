const EDITOR_SCOPE_SELECTOR = [
  "[data-qubix-node-scope]",
  "[data-qubix-embedded-ui]",
  "[data-qubix-canvas]",
  "[data-qubix-popover]",
].join(",");

function editorScopeFrom(target: EventTarget | null) {
  if (!(target instanceof Element)) {
    return undefined;
  }

  const owner = target.closest<HTMLElement>(EDITOR_SCOPE_SELECTOR);

  return (
    owner?.dataset.qubixNodeScope ??
    owner?.dataset.qubixEmbeddedUi ??
    owner?.dataset.qubixCanvas ??
    owner?.dataset.qubixPopover
  );
}

export function belongsToEditor(target: EventTarget | null, scope: string) {
  return editorScopeFrom(target) === scope;
}

function isDocumentTarget(target: EventTarget | null) {
  return target === document || target === document.body;
}

export function createHotkeyOwner(scope: string) {
  let active = false;

  const activate = (event: Event) => {
    active = belongsToEditor(event.target, scope);
  };

  const owns = (event: Event) => {
    if (!isDocumentTarget(event.target)) {
      return belongsToEditor(event.target, scope);
    }

    const focused = document.activeElement;

    return active && (!focused || focused === document.body || belongsToEditor(focused, scope));
  };

  return { activate, owns };
}
