import { Controls } from "../Controls";
import { QubixEditorProvider } from "../QubixEditorProvider";

import type { LazyEditorOptions, QubixEditorProps } from "../../runtime/createQubix";
import type { PageState } from "../../runtime/prepareCatalog";
import type { PageConfigWithQubixNodes, QubixNode } from "../../validation";

export function AttachedEditor<Node extends QubixNode>({
  page,
  onSave,
  onPublish,
  uploadFile,
  settings,
  ...props
}: QubixEditorProps<Node> & { page: PageState<Node>; settings?: LazyEditorOptions<Node> }) {
  const persistence = {
    uploadFile,
    onSaveDraft: onSave
      ? async (config: PageConfigWithQubixNodes<Node>) => onSave(config)
      : undefined,
    onPublish: onPublish
      ? async (config: PageConfigWithQubixNodes<Node>) => onPublish(config)
      : undefined,
  };

  const options = { ...page.options, ...settings, persistence };

  return (
    <QubixEditorProvider page={{ canvas: page.canvas, options }} suspendHistory={!props.active}>
      <Controls {...props} />
    </QubixEditorProvider>
  );
}
