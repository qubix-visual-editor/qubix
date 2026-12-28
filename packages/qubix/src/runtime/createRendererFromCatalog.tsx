import { type JSX, type ReactNode, useCallback, useMemo, useState } from "react";

import { resolveVariables } from "../document/variables";
import {
  getLayoutForMode,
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

import { type QubixNodeCatalogItem } from "./blockCatalog";
import {
  type CreateRendererFromCatalogParams,
  type QubixProviderData,
  type RenderPageFromCatalogParams,
  type RenderRendererModalParams,
  type ValidateConfigFn,
} from "./publicCatalogTypes";
import { createPageConfigValidatorFromCatalog } from "./validatePageConfigFromCatalog";

import type { CanvasPreview } from "../integration/qubixContainer";
import type { CanvasProps } from "../integration/QubixProvider";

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

// Keep the same host element when editing toggles so nested components retain state.
function wrapBlock(
  block: QubixNode,
  content: ReactNode,
  mode: QubixDevice,
  scope?: string,
  root = false,
) {
  const { id } = block;
  const layout = scope ? getLayoutForMode(block.layout, mode) : undefined;

  return (
    <div
      key={id}
      style={{ display: "contents" }}
      data-qubix-node-id={id}
      data-qubix-node-scope={scope}
      data-overlay-max-width={layout?.maxWidth}
      data-overlay-alignment={layout?.alignment}
      {...(root && scope ? getQubixDropCellProps() : {})}
    >
      <DropOwnerContext.Provider value={scope ? { id, scope } : null}>
        {content}
      </DropOwnerContext.Provider>
    </div>
  );
}

export type EditorRenderPageParams<TData extends QubixProviderData = QubixProviderData> =
  RenderPageFromCatalogParams<TData> & {
    className?: string;
    canvasProps?: CanvasProps;
    preview?: CanvasPreview;
    openedModalId?: string | null;
    openModal?: (modalId: string) => void;
    closeModal?: () => void;
    onDeviceChange?: (device: QubixDevice) => void;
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

  function RenderPageHost({ pageConfig: source, params }: RenderPageHostProps): JSX.Element {
    const pageConfig = useMemo(() => resolveVariables(source), [source]);

    const fallbackMode = params?.mode ?? mode;
    const [measuredMode, setMeasuredMode] = useState(fallbackMode);
    const currentMode = measuredMode;
    const actions = params?.actions;
    const nodeScope = params?.nodeScope;
    const openedModalId = params?.openedModalId;
    const openModal = params?.openModal;
    const closeModal = params?.closeModal;
    const onDeviceChange = params?.onDeviceChange;
    const handleDeviceChange = useCallback(
      (device: QubixDevice) => {
        setMeasuredMode(device);
        onDeviceChange?.(device);
      },
      [onDeviceChange],
    );
    const renderChild = useCallback<RenderQubixNodeFn>(
      (block, options) => {
        const content = renderQubixNode(block as Node, options);

        return content && wrapBlock(block, content, options.mode ?? currentMode, nodeScope);
      },
      [nodeScope, currentMode],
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
          canvasProps={params?.canvasProps}
          device={fallbackMode}
          preview={params?.preview}
          renderQubixNode={renderChild}
          resolveNodeById={resolveNodeById}
          openedModalId={openedModalId}
          openModal={openModal}
          closeModal={closeModal}
          onDeviceChange={handleDeviceChange}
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
    return wrapBlock(block, renderNode(block, { mode }), mode, nodeScope, true);
  }
  const rootProps = nodeScope
    ? { ...getQubixDropParentProps(), "data-qubix-drop-root": nodeScope }
    : {};
  const modalContent = openedModalId ? (
    <div {...rootProps} data-qubix-drop-modal={nodeScope ? openedModalId : undefined}>
      {modalBlocks.map(renderRootBlock)}
    </div>
  ) : null;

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
