import {
  Background,
  BackgroundVariant,
  ReactFlow,
  ReactFlowProvider,
  SelectionMode,
  useNodesState,
  type Node,
  type NodeTypes,
} from "@xyflow/react";
import { useUnit } from "effector-react";
import { type DragEvent, useCallback, useEffect, useMemo } from "react";

import { $activeModalId, $editorTheme, $pageConfig, getModalWidth } from "../../models";
import { type Mode } from "../../models/deviceModes";
import { PreviewToolbar, PreviewToolbarAnchor, PreviewZoomControl } from "../PreviewToolbar";
import { usePreviewFlowInteractionConfig } from "../usePreviewFlowInteractionConfig";

import { PreviewPageNode, type PreviewPageNodeData } from "./PreviewPageNode";
import {
  getModalPreviewShellWidth,
  getPreviewNodeShellWidth,
  type ModalWidth,
} from "./previewWidthOptions";
import { useExternalEditorDragActive } from "./useExternalEditorDragActive";
import { usePreviewFlowScrollToBlock } from "./usePreviewFlowScrollToBlock";
import { PREVIEW_FLOW_DEFAULT_ZOOM, usePreviewFlowViewport } from "./usePreviewFlowViewport";

import styles from "./styles.module.scss";

export const PREVIEW_NODE_GAP = 48;

const EDIT_PREVIEW_MODES = ["desktop", "mobile"] as const satisfies readonly Mode[];

const nodeTypes = { previewPage: PreviewPageNode } satisfies NodeTypes;

function getShellWidths(modalWidth: ModalWidth | null): Record<Mode, number> {
  if (modalWidth != null) {
    return {
      desktop: getModalPreviewShellWidth("desktop", modalWidth),
      mobile: getModalPreviewShellWidth("mobile", modalWidth),
    };
  }

  return {
    desktop: getPreviewNodeShellWidth("desktop"),
    mobile: getPreviewNodeShellWidth("mobile"),
  };
}

function createEditPreviewPageNodes(
  shellWidths: Record<Mode, number>,
): Node<PreviewPageNodeData, "previewPage">[] {
  let offsetX = 0;

  return EDIT_PREVIEW_MODES.map((mode) => {
    const node: Node<PreviewPageNodeData, "previewPage"> = {
      id: `page-${mode}`,
      type: "previewPage",
      position: { x: offsetX, y: 0 },
      draggable: true,
      dragHandle: ".preview-page-drag-handle",
      selectable: false,
      className: "preview-page-node",
      data: { mode },
    };

    offsetX += shellWidths[mode] + PREVIEW_NODE_GAP;

    return node;
  });
}

const defaultPageShellWidths = getShellWidths(null);
const editPreviewPageNodes = createEditPreviewPageNodes(defaultPageShellWidths);
const defaultViewport = { x: 0, y: 0, zoom: PREVIEW_FLOW_DEFAULT_ZOOM };
const options = { hideAttribution: true };

function PreviewFlowInner() {
  const [nodes, setNodes, onNodesChange] = useNodesState(editPreviewPageNodes);
  const theme = useUnit($editorTheme);
  const [activeModalId, pageConfig] = useUnit([$activeModalId, $pageConfig]);
  const isEditorDragActive = useExternalEditorDragActive();
  const config = usePreviewFlowInteractionConfig({ isEditorDragActive });
  const modalWidth = activeModalId ? getModalWidth(pageConfig, activeModalId) : null;
  const shellWidths = useMemo(() => getShellWidths(modalWidth), [modalWidth]);

  useEffect(() => {
    setNodes((currentNodes) => {
      let offsetX = 0;

      return EDIT_PREVIEW_MODES.map((mode) => {
        const existing = currentNodes.find((node) => node.id === `page-${mode}`);
        const nextNode: Node<PreviewPageNodeData, "previewPage"> = {
          id: `page-${mode}`,
          type: "previewPage",
          position: { x: offsetX, y: existing?.position.y ?? 0 },
          draggable: true,
          dragHandle: ".preview-page-drag-handle",
          selectable: false,
          className: "preview-page-node",
          data: { mode },
        };

        offsetX += shellWidths[mode] + PREVIEW_NODE_GAP;

        return nextNode;
      });
    });
  }, [setNodes, shellWidths]);

  usePreviewFlowViewport();
  usePreviewFlowScrollToBlock();

  const handleDragOver = useCallback((event: DragEvent) => {
    event.preventDefault();
  }, []);

  return (
    <>
      <PreviewToolbarAnchor>
        <PreviewToolbar zoomControl={<PreviewZoomControl />} />
      </PreviewToolbarAnchor>
      <ReactFlow
        colorMode={theme}
        nodes={nodes}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        nodesDraggable
        nodesConnectable={false}
        elementsSelectable={false}
        panOnScrollSpeed={1}
        selectionOnDrag={false}
        selectionMode={SelectionMode.Partial}
        onDragOver={handleDragOver}
        minZoom={0.25}
        maxZoom={2}
        defaultViewport={defaultViewport}
        proOptions={options}
        {...config}
      >
        <Background variant={BackgroundVariant.Dots} size={2} />
      </ReactFlow>
    </>
  );
}

export function PreviewFlowCanvas() {
  return (
    <div className={styles.root}>
      <ReactFlowProvider>
        <PreviewFlowInner />
      </ReactFlowProvider>
    </div>
  );
}
