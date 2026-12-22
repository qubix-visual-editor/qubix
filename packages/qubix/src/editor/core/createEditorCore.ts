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
import { deleteModal, locate, renameModal } from "../../document/canvas";
import { createModal } from "../../document/modals";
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
type Result<T = true> = T | EditorFailure;
export type EditorCore<Node extends QubixNode = QubixNode> = {
  getConfig(): PageConfigWithQubixNodes<Node>;
  getSnapshot(): EditorSnapshot<Node>;
  validateConfig: ValidateConfigFn<Node>;
  setConfig(config: ValidateConfigInput<Node>): Result;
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
function failure(code: EditorFailure["error"]["code"], message: string): EditorFailure {
  return { error: { code, message } };
}

export function createEditorCore<Node extends QubixNode = QubixNode>({
  catalog,
  config,
}: EditorCoreOptions<Node>): EditorCore<Node> {
  const validateConfig = createPageConfigValidatorFromCatalog<Node>({ catalog });
  const initial = validateConfig(config);
  if (!initial.success) throw initial.error;
  const createBlock = createQubixNodeFactory(catalog);
  const store = createDocumentStore(
    {
      pageConfig: initial.data,
      validateConfig: validateConfig as ValidateConfigFn,
      slotTitles: slotTitles(catalog),
      onChange: () => {},
    },
    () => {},
  );
  let disposed = false;
  const closed = failure("disposed", "Editor has been disposed");
  const unchanged = failure("unchanged", "No change available");
  const missing = (id: string) => failure("missing", "Unknown block or modal: " + id);
  const getConfig = () => store.getConfig() as PageConfigWithQubixNodes<Node>;
  const getSnapshot = () => store.getSnapshot() as EditorSnapshot<Node>;
  function commit(next: PageConfig, operationId?: string): Result {
    if (disposed) return closed;
    if (next === getConfig()) return unchanged;
    if (!store.commit(next, operationId)) return failure("invalid", store.getError());
    return true;
  }
  function modify(id: string, change: (page: PageConfig) => PageConfig, operationId?: string) {
    if (disposed) return closed;
    const page = getConfig();
    if (!locate(page, id)) return missing(id);
    return commit(change(page), operationId);
  }
  function patch(id: string, changes: EditorPatch, operationId?: string) {
    return modify(id, (page) => patchBlocks(page, [id], changes), operationId);
  }
  function travel(direction: "undo" | "redo"): Result {
    if (disposed) return closed;
    if (!(direction === "undo" ? getSnapshot().canUndo : getSnapshot().canRedo)) return unchanged;
    return store[direction]() ? true : failure("invalid", store.getError());
  }
  return {
    getConfig,
    getSnapshot,
    validateConfig,
    setConfig(input) {
      if (disposed) return closed;
      if (input === getConfig()) return true;
      const parsed = validateConfig(input);
      if (!parsed.success) return failure("invalid", parsed.error.message);
      store.replace(sanitizeRichTextPage(parsed.data));
      return true;
    },
    insert<Type extends Node["type"]>(
      type: Type,
      props?: Partial<CatalogNode<Node, Type>["props"]>,
      position?: { modalId?: string; after?: string },
    ) {
      if (disposed) return closed;
      const page = getConfig();
      const { after, modalId } = position ?? {};
      if (modalId !== undefined && !Object.hasOwn(page.modals, modalId)) return missing(modalId);
      const anchor = locate(page, after);
      if (after !== undefined && (!anchor || (modalId !== undefined && anchor.modalId !== modalId)))
        return missing(after);
      if (!catalog.some((item) => item.type === type))
        return failure("invalid", "Unknown block type: " + type);
      let node;
      try {
        node = createBlock(type, props);
      } catch (error) {
        return failure("invalid", error instanceof Error ? error.message : "Cannot create block");
      }
      if (locate(page, node.id)) return failure("invalid", "Duplicate block ID: " + node.id);
      const result = commit(insertNewBlock(page, anchor?.modalId ?? modalId, node, after));
      return result === true
        ? ((locate(getConfig(), node.id)?.block ?? node) as CatalogNode<Node, Type>)
        : result;
    },
    update: (id, props, operationId) => patch(id, { props }, operationId),
    patch,
    duplicate(id) {
      if (disposed) return closed;
      const page = getConfig();
      if (!locate(page, id)) return missing(id);
      const { config: next, copies } = duplicateBlocks(page, [id]);
      const result = commit(next);
      return result === true
        ? ((locate(getConfig(), copies[0]) ?? locate(next, copies[0]))!.block as Node)
        : result;
    },
    remove: (id) => modify(id, (page) => removeBlocks(page, [id])),
    move: (id, direction) =>
      direction === 1 || direction === -1
        ? modify(id, (page) => moveSelectedBlocks(page, [id], direction))
        : failure("invalid", "Expected -1 or 1"),
    createModal(title) {
      if (disposed) return closed;
      const created = createModal(getConfig(), title);
      const result = commit(created.config);
      return result === true ? created.modalId : result;
    },
    renameModal: (id, title) =>
      disposed
        ? closed
        : Object.hasOwn(getConfig().modals, id)
          ? commit(renameModal(getConfig(), id, title))
          : missing(id),
    removeModal: (id) =>
      disposed
        ? closed
        : Object.hasOwn(getConfig().modals, id)
          ? commit(deleteModal(getConfig(), id))
          : missing(id),
    undo: () => travel("undo"),
    redo: () => travel("redo"),
    canUndo: () => !disposed && getSnapshot().canUndo,
    canRedo: () => !disposed && getSnapshot().canRedo,
    clearHistory() {
      if (!disposed) store.clearHistory();
    },
    subscribe: (listener) => (disposed ? () => {} : store.subscribe(listener)),
    dispose() {
      disposed = true;
      store.dispose();
    },
  };
}
