import {
  createQubixNodeFactory,
  type CatalogNode,
  type DocumentCatalogItem,
} from "../../catalog/documentCatalog";
import {
  createPageConfigValidatorFromCatalog,
  type ValidateConfigFn,
  type ValidateConfigInput,
} from "../../catalog/validate";
import { deleteModal, locate, renameModal as renameModalConfig } from "../../document/canvas";
import { isBlockSlot } from "../../document/isSlot";
import { createModal as createModalConfig } from "../../document/modals";
import { slotTitles } from "../../lib/slotChildTitles";

import {
  duplicateBlocks,
  insertNewBlock,
  moveSelectedBlocks,
  patchBlocks,
  removeBlocks,
  type FramePatch,
} from "./commands/blockMutations";
import { sanitizeRichTextPage } from "./commands/sanitizeRichTextBlock";
import { createDocumentStore } from "./store/documentStore";

import type { PageConfig, PageConfigWithQubixNodes, QubixNode } from "../../validation";

export type EditorFailure = {
  error: { code: "invalid" | "missing" | "unchanged" | "disposed"; message: string };
};

export type EditorPatch = FramePatch;

export type EditorSnapshot<Node extends QubixNode = QubixNode> = Readonly<{
  config: PageConfigWithQubixNodes<Node>;
  canUndo: boolean;
  canRedo: boolean;
  revision: number;
}>;

export type EditorCoreOptions<Node extends QubixNode = QubixNode> = {
  catalog: DocumentCatalogItem<Node>[];
  config: ValidateConfigInput<NoInfer<Node>>;
};

export type EditorCore<Node extends QubixNode = QubixNode> = {
  getConfig(): PageConfigWithQubixNodes<Node>;
  getSnapshot(): EditorSnapshot<Node>;
  validateConfig: ValidateConfigFn<Node>;
  setConfig(config: ValidateConfigInput<Node>): Result;
  /** Validate and publish synchronous edits as one undo step. */
  batch(run: () => void | Result): Result;
  insert<Type extends Node["type"]>(
    type: Type,
    props?: Partial<CatalogNode<Node, Type>["props"]>,
    position?: { modalId?: string; after?: string },
  ): Result<CatalogNode<Node, Type>>;
  update(id: string, props: Partial<Node["props"]>, operationId?: string): Result;
  patch(id: string, changes: EditorPatch, operationId?: string): Result;
  duplicate(id: string): Result<Node>;
  remove(id: string): Result;
  move(id: string, direction: -1 | 1): Result;
  createModal(title?: string): Result<string>;
  renameModal(id: string, title: string): Result;
  removeModal(id: string): Result;
  undo(): Result;
  redo(): Result;
  canUndo(): boolean;
  canRedo(): boolean;
  clearHistory(): void;
  subscribe(listener: () => void): () => void;
  dispose(): void;
};

type Result<T = true> = T | EditorFailure;

function validateChildReplacement(page: PageConfig, parent: QubixNode, children: QubixNode[]) {
  if (!Array.isArray(children)) return "Expected an array of children";

  if (!children.length) return;

  // IDs in the outgoing subtree are available for reuse.
  const ids = new Set<string>();

  function collectRetainedIds(blocks: QubixNode[]) {
    for (const block of blocks) {
      ids.add(block.id);

      if (block !== parent && block.children) collectRetainedIds(block.children);
    }
  }

  collectRetainedIds(page.blocks);
  for (const modal of Object.values(page.modals)) collectRetainedIds(modal.blocks);

  // Check structure before sanitizing. Catalog validation still runs at commit.
  function validateIncomingChildren(blocks: QubixNode[]): string | undefined {
    for (const block of blocks) {
      if (typeof block?.id !== "string") return "Expected a child block with an ID";

      if (ids.has(block.id)) return "Duplicate block ID: " + block.id;

      ids.add(block.id);

      if (block.children !== undefined) {
        if (!Array.isArray(block.children)) return "Expected an array of children";

        const error = validateIncomingChildren(block.children);

        if (error) return error;
      }
    }
  }

  return validateIncomingChildren(children);
}

export function createEditorCore<Node extends QubixNode = QubixNode>({
  catalog,
  config,
}: EditorCoreOptions<Node>): EditorCore<Node> {
  const validateConfig = createPageConfigValidatorFromCatalog<Node>({ catalog });
  const initial = validateConfig(config);

  if (!initial.success) {
    throw initial.error;
  }

  const createBlock = createQubixNodeFactory(catalog);
  const slots = slotTitles(catalog);
  const store = createDocumentStore(
    {
      pageConfig: initial.data,
      validateConfig: validateConfig as ValidateConfigFn,
      slotTitles: slots,
      onChange: () => {},
    },
    () => {},
  );

  let disposed = false;
  let draft: { config: PageConfig; failure?: EditorFailure } | undefined;

  function failure(code: EditorFailure["error"]["code"], message: string): EditorFailure {
    const result = { error: { code, message } };

    if (draft) draft.failure ??= result;

    return result;
  }

  const forbidden = (command: string) => failure("invalid", command + " is unavailable in batch");
  const closed = failure("disposed", "Editor has been disposed");
  const unchanged = failure("unchanged", "No change available");
  const missing = (id: string) => failure("missing", "Unknown block or modal: " + id);

  const getConfig = () => (draft?.config ?? store.getConfig()) as PageConfigWithQubixNodes<Node>;
  const getSnapshot = () => store.getSnapshot() as EditorSnapshot<Node>;

  function batch(run: () => void | Result): Result {
    if (disposed) return closed;

    if (draft) return forbidden("Nested batch");

    if (Object.prototype.toString.call(run) === "[object AsyncFunction]") {
      return forbidden("Async callback");
    }

    draft = { config: getConfig() };

    let next: PageConfig;

    try {
      const result = run();

      if (draft.failure) return draft.failure;

      if (result && typeof result === "object") {
        if ("then" in result) return forbidden("Async callback");

        if ("error" in result && result.error.code !== "unchanged") return result;
      }

      next = draft.config;
    } finally {
      draft = undefined;
    }

    // Leave the draft before publishing so listeners can start independent edits.
    return commit(next);
  }

  function commit(next: PageConfig, operationId?: string): Result {
    if (disposed) {
      return closed;
    }

    if (draft?.failure) return draft.failure;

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

  function modify(
    id: string,
    change: (page: PageConfig) => PageConfig,
    operationId?: string,
  ): Result {
    if (disposed) {
      return closed;
    }

    const page = getConfig();

    if (!locate(page, id)) {
      return missing(id);
    }

    return commit(change(page), operationId);
  }

  function patch(id: string, changes: EditorPatch, operationId?: string): Result {
    if (disposed) return closed;

    const page = getConfig();
    const target = locate(page, id);

    if (!target) return missing(id);

    if (changes.children !== undefined) {
      if (!isBlockSlot(target.block) && !slots.has(target.block.type)) {
        return failure("invalid", "Block is not a container: " + id);
      }

      const error = validateChildReplacement(page, target.block, changes.children);

      if (error) return failure("invalid", error);
    }

    return commit(patchBlocks(page, [id], changes), operationId);
  }

  function travel(direction: "undo" | "redo"): Result {
    if (draft) return forbidden(direction);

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

  function setConfig(input: ValidateConfigInput<Node>): Result {
    if (draft) return forbidden("setConfig");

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

    store.replace(sanitizeRichTextPage(parsed.data));
    return true;
  }

  function insert<Type extends Node["type"]>(
    type: Type,
    props?: Partial<CatalogNode<Node, Type>["props"]>,
    position?: { modalId?: string; after?: string },
  ): Result<CatalogNode<Node, Type>> {
    if (disposed) {
      return closed;
    }

    const page = getConfig();
    const { after, modalId } = position ?? {};

    if (modalId !== undefined && !Object.hasOwn(page.modals, modalId)) {
      return missing(modalId);
    }

    const anchor = locate(page, after);

    if (after !== undefined && !anchor) {
      return missing(after);
    }

    if (after !== undefined && modalId !== undefined && anchor?.modalId !== modalId) {
      return missing(after);
    }

    if (!catalog.some((item) => item.type === type)) {
      return failure("invalid", "Unknown block type: " + type);
    }

    let node: CatalogNode<Node, Type>;

    try {
      node = createBlock(type, { props });
    } catch (error) {
      return failure("invalid", error instanceof Error ? error.message : "Cannot create block");
    }

    if (locate(page, node.id)) {
      return failure("invalid", "Duplicate block ID: " + node.id);
    }

    const result = commit(insertNewBlock(page, anchor?.modalId ?? modalId, node, after));

    if (result !== true) {
      return result;
    }

    return (locate(getConfig(), node.id)?.block ?? node) as CatalogNode<Node, Type>;
  }

  function update(id: string, props: Partial<Node["props"]>, operationId?: string): Result {
    return patch(id, { props }, operationId);
  }

  function duplicate(id: string): Result<Node> {
    if (disposed) {
      return closed;
    }

    const page = getConfig();

    if (!locate(page, id)) {
      return missing(id);
    }

    const { config: next, copies } = duplicateBlocks(page, [id]);
    const result = commit(next);

    if (result !== true) {
      return result;
    }

    const copy = locate(getConfig(), copies[0]);

    if (!copy) {
      return failure("invalid", "Cannot duplicate block: " + id);
    }

    return copy.block as Node;
  }

  function remove(id: string): Result {
    return modify(id, (page) => removeBlocks(page, [id]));
  }

  function move(id: string, direction: -1 | 1): Result {
    if (direction !== 1 && direction !== -1) {
      return failure("invalid", "Expected -1 or 1");
    }

    return modify(id, (page) => moveSelectedBlocks(page, [id], direction));
  }

  function createModal(title?: string): Result<string> {
    if (disposed) {
      return closed;
    }

    const created = createModalConfig(getConfig(), title);
    const result = commit(created.config);

    if (result !== true) {
      return result;
    }

    return created.modalId;
  }

  function renameModal(id: string, title: string): Result {
    if (disposed) {
      return closed;
    }

    if (!Object.hasOwn(getConfig().modals, id)) {
      return missing(id);
    }

    return commit(renameModalConfig(getConfig(), id, title));
  }

  function removeModal(id: string): Result {
    if (disposed) {
      return closed;
    }

    if (!Object.hasOwn(getConfig().modals, id)) {
      return missing(id);
    }

    return commit(deleteModal(getConfig(), id));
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

  return {
    getConfig,
    getSnapshot,
    validateConfig,
    setConfig,
    batch,
    insert,
    update,
    patch,
    duplicate,
    remove,
    move,
    createModal,
    renameModal,
    removeModal,
    undo,
    redo,
    canUndo,
    canRedo,
    clearHistory,
    subscribe,
    dispose,
  };
}
