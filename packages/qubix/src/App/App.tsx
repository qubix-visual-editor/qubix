import { useUnit } from "effector-react";
import { type ReactNode } from "react";

import { $editorTheme } from "../features/Editor/models";
import { EditorPage, type RenderModalParams } from "../pages/Editor";
import { type EditorRuntime, type EditorPersistence } from "../shared/editorApiContext";
import { EditorApiProvider } from "../shared/EditorApiProvider";
import { type QubixNode, type PageConfig } from "../validation";

import styles from "./styles.module.scss";

type AppProps<
  Block extends QubixNode = QubixNode,
  TData extends Record<string, unknown> = Record<string, unknown>,
> = {
  content?: PageConfig | null;
  persistence: EditorPersistence;
  providerData?: TData;
  /**
   * Editor runtime created via catalog helpers.
   *
   * Templates are configured at runtime creation stage, for example:
   * `createEditorFromCatalog({ ..., templates: appTemplates })`.
   */
  runtime: EditorRuntime<Block>;
  renderModal?: (params: RenderModalParams) => ReactNode;
};

export function App<
  Block extends QubixNode = QubixNode,
  TData extends Record<string, unknown> = Record<string, unknown>,
>({ content, persistence, providerData, renderModal, runtime }: AppProps<Block, TData>) {
  const theme = useUnit($editorTheme);

  return (
    <div data-qubix-editor data-theme={theme} className={styles.root}>
      <EditorApiProvider persistence={persistence} runtime={runtime}>
        <EditorPage<TData>
          content={content ?? null}
          providerData={providerData}
          renderModal={renderModal}
        />
      </EditorApiProvider>
    </div>
  );
}
