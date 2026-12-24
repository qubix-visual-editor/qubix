import { Toast } from "@heroui/react";
import { type Scope, fork } from "effector";
import { Provider } from "effector-react";
import { type JSX, type ReactNode } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import * as z from "zod/mini";

import { App } from "./App";
import { $editorTheme, getInitialEditorTheme } from "./features/Editor";
import { configureBlockRegistry } from "./features/Editor/lib/blockRegistry";
import { configureCreateFrameByComponentType } from "./features/Editor/lib/createFrameByComponentType";
import { type ComponentsMap } from "./integration";
import { type RenderModalParams } from "./pages/Editor";
import { type NormalizedEditorPersistence } from "./runtime/publicCatalogTypes";
import { type EditorRuntime, type EditorSettings } from "./shared/editorApiContext";
import { createPageConfigSchema, type QubixNode, type PageConfig } from "./validation";

export type CreateEditorRuntimeParams<Node extends QubixNode = QubixNode> = {
  settings: EditorSettings<Node>;
  blockSchema: z.ZodMiniType<Node>;
  qubixSchemas: Record<Node["type"], [z.ZodMiniObject, Node["props"]]>;
  createQubixNode: (
    componentType: Node["type"],
    props?: Record<string, unknown>,
    layout?: Node["layout"],
    children?: Node[],
  ) => Node;
};

export function createEditorRuntime<Node extends QubixNode = QubixNode>({
  settings,
  blockSchema,
  qubixSchemas,
  createQubixNode,
}: CreateEditorRuntimeParams<Node>): EditorRuntime<Node> {
  const schemas = createPageConfigSchema(blockSchema, qubixSchemas);

  return {
    settings,
    schemas,
    createQubixNode: (componentType, props, layout, children) =>
      createQubixNode(componentType as Node["type"], props, layout, children as Node[] | undefined),
  };
}

type QubixProviderData = Record<string, unknown>;

export type RenderEditorParams<
  Node extends QubixNode = QubixNode,
  TData extends QubixProviderData = QubixProviderData,
> = {
  persistence: NormalizedEditorPersistence;
  runtime: EditorRuntime<Node>;
  components: ComponentsMap<Node>;
  content: PageConfig;
  providerData?: TData;
  renderModal?: (params: RenderModalParams) => ReactNode;
};

export type CreateEditorInstanceParams<
  Node extends QubixNode = QubixNode,
  TData extends QubixProviderData = QubixProviderData,
> = RenderEditorParams<Node, TData>;

export type RenderEditorInstanceParams<TData extends QubixProviderData = QubixProviderData> = {
  content?: PageConfig | null;
  providerData?: TData;
  renderModal?: (params: RenderModalParams) => ReactNode;
};

export type EditorInstance<
  Node extends QubixNode = QubixNode,
  TData extends QubixProviderData = QubixProviderData,
> = {
  runtime: EditorRuntime<Node>;
  scope: Scope;
  render: (params?: RenderEditorInstanceParams<TData>) => JSX.Element;
};

export function createEditorInstance<
  Node extends QubixNode = QubixNode,
  TData extends QubixProviderData = QubixProviderData,
>({
  content,
  persistence,
  providerData,
  renderModal,
  runtime,
  components,
}: CreateEditorInstanceParams<Node, TData>): EditorInstance<Node, TData> {
  const scope = fork({
    values: new Map().set($editorTheme, getInitialEditorTheme()),
  });

  const mountEditor = (params?: RenderEditorInstanceParams<TData>): JSX.Element => {
    configureBlockRegistry(components as ComponentsMap);
    configureCreateFrameByComponentType((componentType) =>
      runtime.createQubixNode(componentType as Node["type"]),
    );

    return (
      <DndProvider backend={HTML5Backend}>
        <Provider value={scope}>
          <App<Node, TData>
            content={params?.content ?? content}
            persistence={persistence}
            providerData={params?.providerData ?? providerData}
            renderModal={params?.renderModal ?? renderModal}
            runtime={runtime}
          />

          <Toast.Provider />
        </Provider>
      </DndProvider>
    );
  };

  return {
    runtime,
    scope,
    render: mountEditor,
  };
}
