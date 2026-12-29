import type { PageConfig } from "../validation";
import type { AnyExtension, Extensions } from "@tiptap/react";

/** Optional history owner while a shared document is attached. */
export interface CollaborationBinding {
  commit(previous: PageConfig, next: PageConfig, grouped: boolean): boolean;
  canUndo(): boolean;
  canRedo(): boolean;
  undo(): void;
  redo(): void;
  finish(): void;
  clear(): void;
  richText(id: string): AnyExtension | undefined;
}

export type SessionPresence =
  | { state: "online"; count: number }
  | { state: "connecting" | "offline" | "paused" };

export interface CollaborationApi {
  setPresence?(presence: SessionPresence | undefined): void;
  getMetadata?(): import("../catalog/portable").PortableCatalog;
  validateRemote?: import("../catalog/validate").ValidateConfigFn;
  setRepairing?(active: boolean): void;
  getConfig(): PageConfig;
  applyRemote(config: PageConfig): boolean;
  attach(binding: CollaborationBinding): () => void;
  loadRichText(): Promise<{ extensions: Extensions; sanitize: (html: string) => string }>;
  selectedIds: string[];
  overlay: HTMLElement | null;
  notify(message: string): void;
}
