import { type ModalWidth, type QubixNode, type PageConfig } from "@/validation";

import { patchRichTextInPageConfig } from "./patchRichTextInPageConfig";

export type EditorModalConfig = {
  blocks: QubixNode<string>[];
  title?: string;
  width?: ModalWidth;
};

export type EditorPageConfig = Omit<PageConfig, "modals"> & {
  modals: Record<string, EditorModalConfig>;
};

export type IncomingEditorPageConfig = Omit<PageConfig, "modals"> & {
  modals?: Record<string, EditorModalConfig>;
};

/** Ensures modals exist and migrates/sanitizes rich-text content for the editor. */
export function prepareEditorPageConfig(config: IncomingEditorPageConfig): EditorPageConfig {
  const patched = patchRichTextInPageConfig({
    ...config,
    modals: config.modals ?? {},
  });

  return {
    ...patched,
    modals: patched.modals ?? {},
  };
}
