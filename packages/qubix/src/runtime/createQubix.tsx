import { lazy, useContext, useState, type ComponentType } from "react";

import { DocumentContext } from "../editor/provider/context";

import { EditorMount, Launcher } from "./EditorMount";
import { prepareCatalog } from "./prepareCatalog";

import type { CreateQubixNodeFromCatalog } from "../catalog/documentCatalog";
import type { EditorProviderProps, UseEditorOptions } from "../editor/types";
import type { PageConfigWithQubixNodes, QubixNode } from "../validation";
import type {
  CreateEditorFromCatalogParams,
  ValidateConfigFn,
  UploadFileHandler,
} from "./publicCatalogTypes";

type DataMap = Record<string, unknown>;
export type QubixPageProps<
  Node extends QubixNode = QubixNode,
  Data extends DataMap = DataMap,
> = Omit<EditorProviderProps<Node, Data>, "persistence" | "onChange"> & {
  onChange?: (page: PageConfigWithQubixNodes<Node>) => void;
};
export type QubixEditorProps<Node extends QubixNode = QubixNode> = UseEditorOptions & {
  onSave?: (page: PageConfigWithQubixNodes<Node>) => Promise<void> | void;
  onPublish?: (page: PageConfigWithQubixNodes<Node>) => Promise<void> | void;
  uploadFile?: UploadFileHandler;
};
export type LazyEditorOptions<Node extends QubixNode = QubixNode> = Pick<
  CreateEditorFromCatalogParams<Node>,
  "listSearchAdapters" | "templates" | "supportsHeight" | "colorPresets"
>;
export type CreateQubixOptions<
  Node extends QubixNode = QubixNode,
  Data extends DataMap = DataMap,
> = CreateEditorFromCatalogParams<Node, Data> & {
  loadEditorOptions?: () => Promise<LazyEditorOptions<Node>>;
};
export type Qubix<Node extends QubixNode = QubixNode, Data extends DataMap = DataMap> = {
  Page: ComponentType<QubixPageProps<Node, Data>>;
  Editor: ComponentType<QubixEditorProps<Node>>;
  createBlock: CreateQubixNodeFromCatalog<Node>;
  validateConfig: ValidateConfigFn<Node>;
};

export function createQubix<Node extends QubixNode = QubixNode, Data extends DataMap = DataMap>(
  options: CreateQubixOptions<Node, Data>,
): Qubix<Node, Data> {
  const { loadEditorOptions, ...params } = options;
  const { Page, createBlock, validateConfig } = prepareCatalog<Node, Data>(params);

  function load() {
    return lazy(async () => {
      const [{ AttachedEditor }, settings] = await Promise.all([
        import("../editor/react/AttachedEditor"),
        loadEditorOptions?.(),
      ]);

      return {
        default: (props: QubixEditorProps<Node>) => (
          <AttachedEditor<Node> {...props} settings={settings} />
        ),
      };
    });
  }
  function Editor(props: QubixEditorProps<Node>) {
    const doc = useContext(DocumentContext);

    if (!doc) throw Error("qubix.Editor requires a parent qubix.Page");

    return doc.writable ? <WritableEditor {...props} /> : null;
  }
  function WritableEditor(props: QubixEditorProps<Node>) {
    const [local, setLocal] = useState(props.defaultActive ?? false);
    const active = props.active ?? local;
    const [overlay, setOverlay] = useState(() => ({ View: load(), failed: false }));
    const { View, failed } = overlay;
    const change = (next: boolean) => {
      if (props.active === undefined) setLocal(next);

      props.onActiveChange?.(next);
    };
    const canToggle = props.active === undefined || !!props.onActiveChange;

    if (failed)
      return (
        <Launcher
          placement={props.placement}
          retry
          onClick={() => {
            setOverlay({ View: load(), failed: false });

            if (!active) change(true);
          }}
        />
      );

    return (
      <EditorMount
        View={View}
        options={props}
        active={active}
        change={canToggle ? change : undefined}
        onFailure={() => {
          setOverlay({ View, failed: true });

          if (canToggle) change(false);
        }}
      />
    );
  }
  return { Page, Editor, createBlock, validateConfig };
}
