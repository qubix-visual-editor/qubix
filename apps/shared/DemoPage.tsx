import type { Qubix, QubixPageProps } from "@qubix-editor/editor/runtime";
import type { PageConfigWithQubixNodes, QubixNode } from "@qubix-editor/editor/validation";
import { useState } from "react";
import type { pageStorage } from "./pageStorage";

export function DemoPage<Node extends QubixNode, Data extends Record<string, unknown>>({
  canEdit,
  initial,
  storage,
  qubix,
  ...display
}: Pick<QubixPageProps<Node, Data>, "mode" | "className" | "providerData"> & {
  canEdit: boolean;
  initial: PageConfigWithQubixNodes<Node>;
  storage: ReturnType<typeof pageStorage<PageConfigWithQubixNodes<Node>>>;
  qubix: Qubix<Node, Data>;
}) {
  const [published, setPublished] = useState(() => storage.published(initial));
  const [draft, setDraft] = useState<typeof initial>();
  const [active, setActive] = useState(false);

  return (
    <qubix.Page
      {...display}
      config={canEdit && active && draft ? draft : published}
      onChange={canEdit ? setDraft : undefined}
    >
      {canEdit && (
        <qubix.Editor
          draggable
          active={active}
          onActiveChange={(next) => {
            if (next) setDraft((current) => current ?? storage.draft(published));
            setActive(next);
          }}
          onSave={storage.saveDraft}
          onPublish={async (page) => {
            await storage.publish(page);
            setPublished(page);
          }}
          uploadFile={async (file) => URL.createObjectURL(file)}
        />
      )}
    </qubix.Page>
  );
}
