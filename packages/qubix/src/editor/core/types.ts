import type { FramePatch, SelectionPatch } from "./commands/blockMutations";
import type { Target } from "./commands/drop";
import type { HistoryHost } from "./history/historyStore";
import type {
  CatalogNode,
  CreateQubixNodeFromCatalog,
  DocumentCatalogItem,
} from "../../catalog/documentCatalog";
import type { ValidateConfigFn, ValidateConfigInput } from "../../catalog/validate";
import type { EditorDragItem } from "../../document/layerDnDTypes";
import type { VariableDraft } from "../../document/variables";
import type { PageConfigWithQubixNodes, QubixNode } from "../../validation";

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

export type Position = { modalId?: string; after?: string };

export type OperationId = string | symbol;

export type EditorCore<Node extends QubixNode = QubixNode> = {
  getConfig(): PageConfigWithQubixNodes<Node>;
  getSnapshot(): EditorSnapshot<Node>;
  validateConfig: ValidateConfigFn<Node>;
  setConfig(config: ValidateConfigInput<Node>): Result;
  applyConfig(config: ValidateConfigInput<Node>, operationId?: OperationId): Result;
  rename(id: string, title: string): Result;
  patchMany(ids: string[], changes: SelectionPatch, operationId?: OperationId): Result;
  duplicateMany(ids: string[]): Result<string[]>;
  removeMany(ids: string[]): Result;
  moveMany(ids: string[], direction: 1 | -1): Result;
  group(ids: string[]): Result<string>;
  ungroup(id: string): Result<string[]>;
  paste(block: Node, position?: Position): Result<string>;
  insertTemplate(
    template: { kind?: "section" | "page"; blocks: Node[] },
    position?: Position | Target,
  ): Result;
  drop(item: EditorDragItem, target: Target): Result<string>;
  toggleVisibility(id: string, mode?: "desktop" | "mobile", ids?: string[]): Result;
  saveVariable(variable: VariableDraft): Result;
  removeVariable(name: string): Result;
  /** Validate and publish synchronous edits as one undo step. */
  batch(run: () => void | Result): Result;
  insert<Type extends Node["type"]>(
    type: Type,
    props?: Partial<CatalogNode<Node, Type>["props"]>,
    position?: Position,
  ): Result<CatalogNode<Node, Type>>;
  update(id: string, props: Partial<Node["props"]>, operationId?: OperationId): Result;
  patch(id: string, changes: EditorPatch, operationId?: OperationId): Result;
  duplicate(id: string): Result<Node>;
  remove(id: string): Result;
  move(id: string, direction: -1 | 1): Result;
  createModal(title?: string): Result<string>;
  renameModal(id: string, title: string, operationId?: OperationId): Result;
  removeModal(id: string): Result;
  undo(): Result;
  redo(): Result;
  canUndo(): boolean;
  canRedo(): boolean;
  clearHistory(): void;
  subscribe(listener: () => void): () => void;
  dispose(): void;
};

export type Result<T = true> = T | EditorFailure;

export type CoreHost<Node extends QubixNode> = HistoryHost & {
  resolvedCatalog: readonly {
    type: string;
    editor?: { name?: string; getLayerName?: (node: Node) => string; slot?: unknown };
  }[];
  createBlock: CreateQubixNodeFromCatalog<Node>;
};
