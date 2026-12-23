import { type JSX, type ReactNode, useCallback, useMemo } from "react";

import { type QubixNodeCatalogItem } from "../catalog";
import {
  getQubixDropCellProps,
  getQubixDropParentProps,
  QubixProvider,
  createQubixNodeRegistry,
  filterHiddenQubixNodes,
  useQubixModalRuntime,
  type ComponentsMap,
  type RenderQubixNodeFn,
  type QubixDevice,
} from "../integration";
import { DropOwnerContext } from "../integration/dropOwner";
import { SlotTitlesContext } from "../integration/slotTitlesContext";
import { slotTitles } from "../lib/slotChildTitles";
import { type QubixNode, type PageConfigWithQubixNodes } from "../validation";

import {
  type CreateRendererFromCatalogParams,
  type QubixProviderData,
  type RenderPageFromCatalogParams,
  type RenderRendererModalParams,
  type ValidateConfigFn,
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

export type EditorRenderPageParams<TData extends QubixProviderData = QubixProviderData> =
  RenderPageFromCatalogParams<TData> & {
    className?: string;
    openedModalId?: string | null;
    openModal?: (modalId: string) => void;
    closeModal?: () => void;
  };

export function createRenderPageFromCatalog<Node extends QubixNode = QubixNode>(
  {
    catalog,
    mode = "desktop",
    className = "catalog-renderer",
    renderModal,
  }: CreateRendererFromCatalogParams<Node>,
  titles = slotTitles(catalog),
) {
  const { renderQubixNode } = createQubixNodeRegistry<Node>(createCatalogComponents(catalog));

  type RenderPageHostProps = {
    pageConfig: PageConfigWithQubixNodes<Node>;
    params?: EditorRenderPageParams;
  };

  function RenderPageHost({ pageConfig, params }: RenderPageHostProps): JSX.Element {
    const currentMode = params?.mode ?? mode;
    const actions = params?.actions;
    const nodeScope = params?.nodeScope;
    const openedModalId = params?.openedModalId;
    const openModal = params?.openModal;
    const closeModal = params?.closeModal;
    const renderChild = useCallback<RenderQubixNodeFn>(
      (block, options) => {
        const content = renderQubixNode(block as Node, options);
        return nodeScope && content ? (
          <div
            key={block.id}
            style={{ display: "contents" }}
            data-qubix-node-id={block.id}
            data-qubix-node-scope={nodeScope}
          >
            <DropOwnerContext.Provider value={{ id: block.id, scope: nodeScope }}>
              {content}
            </DropOwnerContext.Provider>
          </div>
        ) : (
          content
        );
      },
      [nodeScope],
    );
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
      <SlotTitlesContext.Provider value={titles}>
        <QubixProvider
          data={data}
          device={currentMode}
          renderQubixNode={renderChild}
          resolveNodeById={resolveNodeById}
          openedModalId={openedModalId}
          openModal={openModal}
          closeModal={closeModal}
        >
          <RendererContent
            blocks={pageConfig.blocks}
            modals={pageConfig.modals}
            mode={currentMode}
            className={params?.className ?? className}
            renderModal={renderModal}
            renderNode={renderQubixNode}
            nodeScope={nodeScope}
          />
        </QubixProvider>
      </SlotTitlesContext.Provider>
    );
  }

  return (
    pageConfig: PageConfigWithQubixNodes<Node>,
    params?: EditorRenderPageParams,
  ): JSX.Element | null => {
    return <RenderPageHost pageConfig={pageConfig} params={params} />;
  };
}

type RendererContentProps<Node extends QubixNode = QubixNode> = {
  blocks: Node[];
  modals: PageConfigWithQubixNodes<Node>["modals"];
  mode: QubixDevice;
  className: string;
  renderNode: (block: Node, options: { mode: QubixDevice }) => ReactNode;
  nodeScope?: string;
  renderModal?: (params: RenderRendererModalParams<Node>) => ReactNode;
};

// eslint-disable-next-line react-refresh/only-export-components
function RendererContent<Node extends QubixNode = QubixNode>({
  blocks,
  modals,
  mode,
  className,
  renderModal,
  renderNode,
  nodeScope,
}: RendererContentProps<Node>): JSX.Element {
  const { openedModalId, closeModal } = useQubixModalRuntime();
  const modalBlocks = filterHiddenQubixNodes(
    (openedModalId ? modals[openedModalId]?.blocks : []) ?? [],
    mode,
  );
  function renderRootBlock(block: Node) {
    return (
      <div
        key={block.id}
        {...getQubixDropCellProps()}
        data-qubix-node-id={block.id}
        data-qubix-node-scope={nodeScope}
      >
        <DropOwnerContext.Provider value={nodeScope ? { id: block.id, scope: nodeScope } : null}>
          {renderNode(block, { mode })}
        </DropOwnerContext.Provider>
      </div>
    );
  }
  const rootProps = { ...getQubixDropParentProps(), "data-qubix-drop-root": nodeScope };
  const modalContent =
    nodeScope && openedModalId ? (
      <div {...rootProps} data-qubix-drop-modal={openedModalId}>
        {modalBlocks.map(renderRootBlock)}
      </div>
    ) : (
      <>{modalBlocks.map(renderRootBlock)}</>
    );

  return (
    <>
      <div {...rootProps} className={className}>
        {filterHiddenQubixNodes(blocks, mode).map(renderRootBlock)}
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
}: CreateRendererFromCatalogParams<Node>): {
  renderPage: (
    pageConfig: PageConfigWithQubixNodes<Node>,
    params?: EditorRenderPageParams<TData>,
  ) => JSX.Element | null;
  validateConfig: ValidateConfigFn<Node>;
} {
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
