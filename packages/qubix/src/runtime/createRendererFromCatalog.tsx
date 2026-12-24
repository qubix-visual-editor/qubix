import { type JSX, type ReactNode, useCallback, useMemo } from "react";

import { type QubixNodeCatalogItem } from "../catalog";
import {
  QubixProvider,
  createQubixNodeRegistry,
  filterHiddenQubixNodes,
  useQubixModalRuntime,
  useRenderQubixNode,
  type ComponentsMap,
  type RenderQubixNodeFn,
  type QubixDevice,
} from "../integration";
import { type QubixNode, type PageConfigWithQubixNodes } from "../validation";

import {
  type CreateRendererFromCatalogParams,
  type PublicPageRuntimeFromCatalog,
  type RenderPageFromCatalogParams,
  type RenderRendererModalParams,
} from "./publicCatalogTypes";
import { createPageConfigValidatorFromCatalog } from "./validatePageConfigFromCatalog";

export type {
  CreateRendererFromCatalogParams,
  PublicPageRuntimeFromCatalog,
  RenderPageFromCatalog,
  RenderPageFromCatalogParams,
  RenderRendererModalParams,
  ValidateConfigFn,
  ValidateConfigInput,
} from "./publicCatalogTypes";

function createCatalogComponents<Node extends QubixNode = QubixNode>(
  catalog: QubixNodeCatalogItem<Node>[],
): ComponentsMap<Node> {
  return Object.fromEntries(
    catalog.map((item) => [item.type, item.component]),
  ) as ComponentsMap<Node>;
}

function indexBlocksById<Node extends QubixNode = QubixNode>(
  blocks: Node[],
  map: Map<string, Node>,
): void {
  blocks.forEach((block) => {
    map.set(block.id, block);

    const children = block.children as Node[] | undefined;
    if (children && children.length > 0) {
      indexBlocksById(children, map);
    }
  });
}

function createRenderPageFromCatalog<Node extends QubixNode = QubixNode>({
  catalog,
  mode = "desktop",
  className = "catalog-renderer",
  renderModal,
}: CreateRendererFromCatalogParams<Node>) {
  const { renderQubixNode } = createQubixNodeRegistry<Node>(createCatalogComponents(catalog));

  type RenderPageHostProps = {
    pageConfig: PageConfigWithQubixNodes<Node>;
    params?: RenderPageFromCatalogParams;
  };

  function RenderPageHost({ pageConfig, params }: RenderPageHostProps): JSX.Element {
    const currentMode = params?.mode ?? mode;
    const actions = params?.actions;
    const rawProviderData = params?.providerData;

    const data = useMemo(() => {
      const providerData = rawProviderData ?? {};

      return actions
        ? {
            ...providerData,
            actions,
          }
        : providerData;
    }, [actions, rawProviderData]);

    const nodeById = useMemo(() => {
      const map = new Map<string, Node>();

      indexBlocksById(pageConfig.blocks as Node[], map);

      Object.values(pageConfig.modals).forEach((modalConfig) => {
        indexBlocksById(modalConfig.blocks as Node[], map);
      });

      return map;
    }, [pageConfig.blocks, pageConfig.modals]);

    const resolveNodeById = useCallback((nodeId: string) => nodeById.get(nodeId), [nodeById]);

    return (
      <QubixProvider
        data={data}
        device={currentMode}
        renderQubixNode={renderQubixNode as RenderQubixNodeFn}
        resolveNodeById={resolveNodeById}
      >
        <RendererContent
          blocks={pageConfig.blocks}
          modals={pageConfig.modals}
          mode={currentMode}
          className={className}
          renderModal={renderModal}
        />
      </QubixProvider>
    );
  }

  return (
    pageConfig: PageConfigWithQubixNodes<Node>,
    params?: RenderPageFromCatalogParams,
  ): JSX.Element | null => {
    return <RenderPageHost pageConfig={pageConfig} params={params} />;
  };
}

type RendererContentProps<Node extends QubixNode = QubixNode> = {
  blocks: Node[];
  modals: PageConfigWithQubixNodes<Node>["modals"];
  mode: QubixDevice;
  className: string;
  renderModal?: (params: RenderRendererModalParams<Node>) => ReactNode;
};

// eslint-disable-next-line react-refresh/only-export-components
function RendererContent<Node extends QubixNode = QubixNode>({
  blocks,
  modals,
  mode,
  className,
  renderModal,
}: RendererContentProps<Node>): JSX.Element {
  const renderQubixNode = useRenderQubixNode();
  const { openedModalId, closeModal } = useQubixModalRuntime();
  const modalBlocks = (openedModalId ? modals[openedModalId]?.blocks : []) ?? [];
  const modalContent = (
    <>
      {modalBlocks.map((block) => (
        <div key={block.id} data-qubix-node-id={block.id}>
          {renderQubixNode(block as Node, { mode })}
        </div>
      ))}
    </>
  );

  return (
    <>
      <div className={className}>
        {filterHiddenQubixNodes(blocks, mode).map((block) => (
          <div key={block.id} data-qubix-node-id={block.id}>
            {renderQubixNode(block, { mode })}
          </div>
        ))}
      </div>

      {renderModal?.({
        isOpen: Boolean(openedModalId),
        modalId: openedModalId,
        onClose: closeModal,
        mode,
        blocks: modalBlocks as Node[],
        content: modalContent,
        modals,
      })}
    </>
  );
}

export function createRendererFromCatalog<
  Node extends QubixNode = QubixNode,
  TData extends Record<string, unknown> = Record<string, unknown>,
>({
  catalog,
  mode = "desktop",
  className = "catalog-renderer",
  renderModal,
}: CreateRendererFromCatalogParams<Node>): PublicPageRuntimeFromCatalog<Node, TData> {
  const validateConfig = createPageConfigValidatorFromCatalog({ catalog });
  const renderPage = createRenderPageFromCatalog({
    catalog,
    mode,
    className,
    renderModal,
  });

  return {
    renderPage,
    validateConfig,
  };
}
