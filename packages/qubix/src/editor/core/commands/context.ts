import type { PageConfig, QubixNode } from "../../../validation";
import type { CoreHost, EditorFailure, OperationId, Result } from "../types";

export type CommandContext<Node extends QubixNode> = {
  readonly host: CoreHost<Node>;
  readonly disposed: boolean;
  closed: EditorFailure;
  getConfig(): PageConfig;
  commit(next: PageConfig, operationId?: OperationId): Result;
  publish<T>(next: PageConfig, value: T): Result<T>;
  runInBatch(run: () => Result, operationId?: OperationId): Result;
  failure(code: EditorFailure["error"]["code"], message: string): EditorFailure;
  missing(id: string): EditorFailure;
  withFactory<T>(run: () => T): Result<T>;
};
