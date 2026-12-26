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
  let lastEditor = false;

  const activate = (event: Event) => {
    const targetScope = editorScopeFrom(event.target);

    active = targetScope === scope;

    if (targetScope !== undefined) lastEditor = active;
  };

  const owns = (event: Event) => {
    if (!isDocumentTarget(event.target)) {
      return belongsToEditor(event.target, scope);
    }

    const focused = document.activeElement;

    // A click on the page background leaves the selection in the last editor.
    if (event instanceof KeyboardEvent && event.key === "Escape" && focused === document.body) {
      return lastEditor;
    }

    return active && (!focused || focused === document.body || belongsToEditor(focused, scope));
  };

  return { activate, owns };
}
