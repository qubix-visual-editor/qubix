import { type ComponentType } from "react";

import { prepareCatalog } from "../runtime/prepareCatalog";

import { Controls } from "./Controls";
import { QubixEditorProvider } from "./QubixEditorProvider";

import type {
  CreateEditorFromCatalogParams,
  ValidateConfigFn,
} from "../runtime/publicCatalogTypes";
import type { QubixNode } from "../validation";
import type { EditorControlsProps, EditorProviderProps } from "./types";

export type CreateEditorFromCatalogResult<
  Node extends QubixNode = QubixNode,
  Data extends Record<string, unknown> = Record<string, unknown>,
> = {
  Provider: ComponentType<EditorProviderProps<Node, Data>>;
  Controls: ComponentType<EditorControlsProps>;
  validateConfig: ValidateConfigFn<Node>;
};

export function createEditorFromCatalog<
  Node extends QubixNode = QubixNode,
  Data extends Record<string, unknown> = Record<string, unknown>,
>(params: CreateEditorFromCatalogParams<Node, Data>): CreateEditorFromCatalogResult<Node, Data> {
  const { usePage, validateConfig } = prepareCatalog(params);

  function Provider({ children, ...props }: EditorProviderProps<Node, Data>) {
    const { page, content } = usePage(props);

    return (
      <QubixEditorProvider page={page}>
        {content}
        {children}
      </QubixEditorProvider>
    );
  }

  return { Provider, Controls, validateConfig };
}
