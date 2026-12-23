import { useContext } from "react";

import { Controls } from "../Controls";
import { CatalogContext, DocumentContext } from "../provider/context";

import type { LazyEditorOptions, QubixEditorProps } from "../../runtime/createQubix";
import type { QubixNode, PageConfigWithQubixNodes } from "../../validation";

export function AttachedEditor<Node extends QubixNode>({
  onSave,
  onPublish,
  uploadFile,
  settings,
  ...props
}: QubixEditorProps<Node> & { settings?: LazyEditorOptions<Node> }) {
  const doc = useContext(DocumentContext);
  const catalog = useContext(CatalogContext);

  if (!doc || !catalog) return null;

  const persistence = {
    uploadFile,
    onSaveDraft: onSave
      ? async (page: PageConfigWithQubixNodes) => onSave(page as PageConfigWithQubixNodes<Node>)
      : undefined,
    onPublish: onPublish
      ? async (page: PageConfigWithQubixNodes) => onPublish(page as PageConfigWithQubixNodes<Node>)
      : undefined,
  };

  return (
    <DocumentContext.Provider value={{ ...doc, persistence, suspendHistory: !props.active }}>
      <CatalogContext.Provider value={{ ...catalog, ...settings }}>
        <Controls {...props} />
      </CatalogContext.Provider>
    </DocumentContext.Provider>
  );
}
