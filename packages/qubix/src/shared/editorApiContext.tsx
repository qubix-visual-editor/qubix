import { createContext, useContext } from "react";

import { type EditorPersistence } from "../runtime/publicCatalogTypes";

import { isContentSizedBlock } from "./contentSizedBlockTypes";
import { type QubixNode, type EditorSchemaContract } from "../validation";

export type { EditorPersistence };

export type { SlotCatalogMetadata } from "../lib/slotChildTitles";

export type PreviewComponent<Node extends QubixNode = QubixNode> = {
  type: Node["type"];
  name: string;
  description: string;
  icon: React.ReactNode;
};

export type PreviewComponentGroup<Node extends QubixNode = QubixNode> = {
  title: string;
  components: PreviewComponent<Node>[];
};

export type EditorTemplateKind = "section" | "page";

export type PreviewTemplate<Node extends QubixNode = QubixNode> = {
  id: string;
  title: string;
  description?: string;
  kind?: EditorTemplateKind;
  blocks: Node[];
};

export type SupportsHeightFn = (type: string) => boolean;

/** Height resize is off for text/richText even if a host callback returns true. */
export const defaultSupportsHeight: SupportsHeightFn = (type) => !isContentSizedBlock(type);

export type EditorSettings<Node extends QubixNode = QubixNode> = {
  componentsPreviewGroups: PreviewComponentGroup<Node>[];
  componentsPreviewList: PreviewComponent<Node>[];
  templates: PreviewTemplate<Node>[];
  layers: {
    getName: (block: Node) => string;
    getIcon: (block: Node) => React.ReactNode;
  };
  supportsHeight: SupportsHeightFn;
  colorPresets: readonly string[];
};

export type CreateQubixNodeHandler = (
  componentType: string,
  props?: Record<string, unknown>,
  layout?: QubixNode["layout"],
  children?: QubixNode[],
) => QubixNode;

export type EditorRuntime<Node extends QubixNode = QubixNode> = {
  settings: EditorSettings<Node>;
  schemas: EditorSchemaContract<Node>;
  createQubixNode: CreateQubixNodeHandler;
};

export type EditorApiContextValue<Node extends QubixNode = QubixNode> = {
  persistence: EditorPersistence;
  runtime: EditorRuntime<Node> | null;
};

export const EditorApiContext = createContext<EditorApiContextValue>({
  runtime: null,
  persistence: {
    getConfig: async () => null,
    uploadFile: async (file) => URL.createObjectURL(file),
  },
});

export function useEditorApi() {
  const ctx = useContext(EditorApiContext);

  if (!ctx) {
    throw new Error("[useEditorApi]: must be used inside EditorApiProvider");
  }

  return ctx;
}

export function useEditorSettings() {
  const { runtime } = useEditorApi();

  if (!runtime) {
    throw new Error("[useEditorSettings]: must be used inside EditorApiProvider");
  }

  return runtime.settings;
}

export function useEditorSchemas() {
  const { runtime } = useEditorApi();

  if (!runtime) {
    throw new Error("[useEditorSchemas]: must be used inside EditorApiProvider");
  }

  return runtime.schemas;
}

export function useEditorRuntime() {
  const { runtime } = useEditorApi();

  if (!runtime) {
    throw new Error("[useEditorRuntime]: must be used inside EditorApiProvider");
  }

  return runtime;
}
