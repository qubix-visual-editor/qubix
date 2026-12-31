import { createQubixNodeFactory } from "../../catalog/documentCatalog";
import {
  createPageConfigValidatorFromCatalog,
  type ValidateConfigFn,
  type ValidateConfigInput,
} from "../../catalog/validate";
import { slotTitles } from "../../lib/slotChildTitles";

import { createBlockCommands } from "./commands/blockCommands";
import { createInsertionCommands } from "./commands/insertionCommands";
import { createModalCommands } from "./commands/modalCommands";
import { sanitizeRichTextPage } from "./commands/sanitizeRichTextBlock";
import { createVariableCommands } from "./commands/variableCommands";
import { createDocumentStore } from "./store/documentStore";

import type { CommandContext } from "./commands/context";
import type {
  CoreHost,
  EditorCore,
  EditorCoreOptions,
  EditorFailure,
  EditorSnapshot,
  OperationId,
  Result,
} from "./types";
import type { PageConfig, PageConfigWithQubixNodes, QubixNode } from "../../validation";

export type {
  EditorCore,
  EditorCoreOptions,
  EditorFailure,
  EditorPatch,
  EditorSnapshot,
} from "./types";

export function createEditorCore<Node extends QubixNode = QubixNode>({
  catalog,
  config,
}: EditorCoreOptions<Node>): EditorCore<Node> {
  const validateConfig = createPageConfigValidatorFromCatalog<Node>({ catalog });
  const initial = validateConfig(config);

  if (!initial.success) {
    throw initial.error;
  }

  const session = createCoreSession<Node>(
    {
      pageConfig: initial.data,
      validateConfig: validateConfig as ValidateConfigFn,
      slotTitles: slotTitles(catalog),
      onChange: () => {},
      resolvedCatalog: catalog,
      createBlock: createQubixNodeFactory(catalog),
    },
    () => {},
  );

  return session.core;
}

// Both adapters share the same command implementation. Only the React host rebinds.
export function createCoreSession<Node extends QubixNode = QubixNode>(
  initial: CoreHost<Node>,
  notify: (message: string) => void,
) {
  let host = initial;
  let disposed = false;
  let draft: { config: PageConfig; failure?: EditorFailure } | undefined;

  const store = createDocumentStore(initial, notify);

  const validateConfig: ValidateConfigFn<Node> = (input) =>
    (host.validateConfig as ValidateConfigFn<Node>)(input);

  function bind(next: CoreHost<Node>, notice: typeof notify) {
    host = next;
    store.bind(next, notice);
  }

  function failure(code: EditorFailure["error"]["code"], message: string): EditorFailure {
    const result = { error: { code, message } };

    if (draft) {
      draft.failure ??= result;
    }

    return result;
  }

  const forbidden = (command: string) => failure("invalid", command + " is unavailable in batch");
  const closed = failure("disposed", "Editor has been disposed");
  const unchanged = failure("unchanged", "No change available");

  const missing = (id: string) => failure("missing", "Unknown block or modal: " + id);

  const getConfig = () => (draft?.config ?? store.getConfig()) as PageConfigWithQubixNodes<Node>;

  const getSnapshot = () => store.getSnapshot() as EditorSnapshot<Node>;

  function batch(run: () => void | Result, operationId?: OperationId): Result {
    if (disposed) {
      return closed;
    }

    if (draft) {
      return forbidden("Nested batch");
    }

    if (Object.prototype.toString.call(run) === "[object AsyncFunction]") {
      return forbidden("Async callback");
    }

    draft = { config: getConfig() };

    let next: PageConfig;

    try {
      const result = run();

      if (draft.failure) {
        return draft.failure;
      }

      if (result && typeof result === "object") {
        if ("then" in result) {
          return forbidden("Async callback");
        }

        if ("error" in result && result.error.code !== "unchanged") {
          return result;
        }
      }

      next = draft.config;
    } finally {
      draft = undefined;
    }

    // Leave the draft before publishing so listeners can start independent edits.
    return commit(next, operationId);
  }

  function commit(next: PageConfig, operationId?: OperationId): Result {
    if (disposed) {
      return closed;
    }

    if (draft?.failure) {
      return draft.failure;
    }

    if (next === getConfig()) {
      return unchanged;
    }

    if (draft) {
      draft.config = next;

      return true;
    }

    if (!store.commit(next, operationId)) {
      return failure("invalid", store.getError());
    }

    return true;
  }

  function applyConfig(input: ValidateConfigInput<Node>, operationId?: OperationId): Result {
    if (disposed) {
      return closed;
    }

    if (input === getConfig()) {
      return unchanged;
    }

    const parsed = validateConfig(input);

    if (!parsed.success) {
      return failure("invalid", parsed.error.message);
    }

    return commit(sanitizeRichTextPage(parsed.data), operationId);
  }

  function setConfig(input: ValidateConfigInput<Node>): Result {
    if (draft) {
      return forbidden("setConfig");
    }

    if (disposed) {
      return closed;
    }

    if (input === getConfig()) {
      return true;
    }

    const parsed = validateConfig(input);

    if (!parsed.success) {
      return failure("invalid", parsed.error.message);
    }

    const next = sanitizeRichTextPage(parsed.data);

    if (store.isShared()) return commit(next);

    store.replace(next);
    host.onChange(next);

    return true;
  }

  function travel(direction: "undo" | "redo"): Result {
    if (draft) {
      return forbidden(direction);
    }

    if (disposed) {
      return closed;
    }

    if (direction === "undo" && !getSnapshot().canUndo) {
      return unchanged;
    }

    if (direction === "redo" && !getSnapshot().canRedo) {
      return unchanged;
    }

    if (!store[direction]()) {
      return failure("invalid", store.getError());
    }

    return true;
  }

  function undo(): Result {
    return travel("undo");
  }

  function redo(): Result {
    return travel("redo");
  }

  function canUndo() {
    return !disposed && getSnapshot().canUndo;
  }

  function canRedo() {
    return !disposed && getSnapshot().canRedo;
  }

  function clearHistory() {
    if (draft) {
      forbidden("clearHistory");

      return;
    }

    if (!disposed) {
      store.clearHistory();
    }
  }

  function subscribe(listener: () => void) {
    if (disposed) {
      return () => {};
    }

    return store.subscribe(listener);
  }

  function dispose() {
    if (draft) {
      forbidden("dispose");

      return;
    }

    disposed = true;
    store.dispose();
  }

  function publish<T>(next: PageConfig, value: T): Result<T> {
    const result = commit(next);

    return result === true ? value : result;
  }

  function withFactory<T>(run: () => T): Result<T> {
    try {
      return run();
    } catch (error) {
      return failure("invalid", error instanceof Error ? error.message : "Cannot create block");
    }
  }

  const context: CommandContext<Node> = {
    // React can rebind the host without recreating the commands.
    get host() {
      return host;
    },
    get disposed() {
      return disposed;
    },
    closed,
    getConfig,
    commit,
    publish,
    runInBatch(run, operationId) {
      return draft ? run() : batch(run, operationId);
    },
    failure,
    missing,
    withFactory,
  };
  const core: EditorCore<Node> = {
    getConfig,
    getSnapshot,
    validateConfig,
    setConfig,
    batch,
    applyConfig,
    ...createBlockCommands(context),
    ...createInsertionCommands(context),
    ...createVariableCommands(context),
    ...createModalCommands(context),
    undo,
    redo,
    canUndo,
    canRedo,
    clearHistory,
    subscribe,
    dispose,
  };

  return {
    core,
    bind,
    finish: store.finish,
    attach: store.attach,
    applyRemote: store.applyRemote,
    richText: store.richText,
  };
}
