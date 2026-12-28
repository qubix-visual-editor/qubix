import {
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
  type NodeTypes,
} from "@xyflow/react";
import { useMemo, useEffect, useState } from "react";

import "@xyflow/react/dist/style.css";

type ItemData = {
  title: string;
  subtitle?: string;
  section?: string;
};

type BundleData = {
  title: string;
};

function ArchItemNode({ data }: NodeProps<Node<ItemData, "archItem">>) {
  return (
    <div className="arch-rf-item">
      <Handle type="target" position={Position.Top} className="arch-rf-handle" />
      {data.section ? <div className="arch-rf-item__section">{data.section}</div> : null}
      <div className="arch-rf-item__title">{data.title}</div>
      {data.subtitle ? <div className="arch-rf-item__sub">{data.subtitle}</div> : null}
      <Handle type="source" position={Position.Bottom} className="arch-rf-handle" />
    </div>
  );
}

function ArchBundleNode({ data }: NodeProps<Node<BundleData, "archBundle">>) {
  return (
    <div className="arch-rf-bundle">
      <Handle type="target" position={Position.Top} className="arch-rf-handle" />
      <span>{data.title}</span>
      <Handle type="source" position={Position.Bottom} className="arch-rf-handle" />
    </div>
  );
}

const nodeTypes = {
  archItem: ArchItemNode,
  archBundle: ArchBundleNode,
} satisfies NodeTypes;

const NODE_W = 240;
const NODE_H = 72;
const BUNDLE_W = 140;
const BUNDLE_H = 32;

const graphNodes: Node[] = [
  {
    id: "react-catalog",
    type: "archItem",
    position: { x: 24, y: 16 },
    data: {
      section: "React-only",
      title: "React catalog",
      subtitle: "/runtime defineBlock + component",
    },
  },
  {
    id: "data-catalog",
    type: "archItem",
    position: { x: 400, y: 16 },
    data: {
      section: "Shared catalog",
      title: "catalog.ts",
      subtitle: "fields and schemas, no React",
    },
  },
  {
    id: "bind-components",
    type: "archItem",
    position: { x: 280, y: 140 },
    data: {
      section: "Browser",
      title: "withCatalogComponents",
      subtitle: "attach React components",
    },
  },
  {
    id: "core",
    type: "archItem",
    position: { x: 560, y: 140 },
    data: {
      section: "Server",
      title: "createEditorCore",
      subtitle: "commands on JSON",
    },
  },
  {
    id: "page-config",
    type: "archItem",
    position: { x: 24, y: 260 },
    data: {
      section: "Host app",
      title: "Page config JSON",
      subtitle: "blocks, props, layout",
    },
  },
  {
    id: "bundle",
    type: "archBundle",
    position: { x: 300, y: 364 },
    data: { title: "createQubix" },
  },
  {
    id: "create-editor",
    type: "archItem",
    position: { x: 80, y: 440 },
    data: {
      section: "Editor runtime",
      title: "qubix.Editor",
      subtitle: "loads on first open",
    },
  },
  {
    id: "create-renderer",
    type: "archItem",
    position: { x: 460, y: 440 },
    data: {
      section: "Page runtime",
      title: "qubix.Page",
    },
  },
  {
    id: "editor-ui",
    type: "archItem",
    position: { x: 80, y: 552 },
    data: {
      title: "QubixEditorProvider",
      subtitle: "selection, history and controls",
    },
  },
  {
    id: "render-page",
    type: "archItem",
    position: { x: 460, y: 552 },
    data: {
      title: "QubixProvider",
      subtitle: "page canvas and blocks",
    },
  },
];

const edgeStyle = { strokeWidth: 1.5 };

const graphEdges: Edge[] = [
  { id: "e-react-catalog-bundle", source: "react-catalog", target: "bundle", style: edgeStyle },
  { id: "e-data-catalog-bind", source: "data-catalog", target: "bind-components", style: edgeStyle },
  { id: "e-data-catalog-core", source: "data-catalog", target: "core", style: edgeStyle },
  { id: "e-bind-bundle", source: "bind-components", target: "bundle", style: edgeStyle },
  { id: "e-config-bundle", source: "page-config", target: "bundle", style: edgeStyle },
  {
    id: "e-bundle-renderer",
    source: "bundle",
    target: "create-renderer",
    style: edgeStyle,
    markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
  },
  {
    id: "e-bundle-editor",
    source: "bundle",
    target: "create-editor",
    style: edgeStyle,
    markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
  },
  {
    id: "e-renderer-page",
    source: "create-renderer",
    target: "render-page",
    style: edgeStyle,
    markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
  },
  {
    id: "e-editor-ui",
    source: "create-editor",
    target: "editor-ui",
    style: edgeStyle,
    markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
  },
];

function withNodeSize(nodes: Node[]): Node[] {
  return nodes.map((node) => {
    const isBundle = node.type === "archBundle";
    return {
      ...node,
      style: {
        width: isBundle ? BUNDLE_W : NODE_W,
        height: isBundle ? BUNDLE_H : NODE_H,
      },
    };
  });
}

function useColorMode(): "light" | "dark" {
  const [mode, setMode] = useState<"light" | "dark">(() =>
    typeof document !== "undefined" && document.documentElement.classList.contains("dark")
      ? "dark"
      : "light",
  );

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setMode(root.classList.contains("dark") ? "dark" : "light");
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return mode;
}

export function ArchitectureFlow() {
  const colorMode = useColorMode();
  const nodes = useMemo(() => withNodeSize(graphNodes), []);
  const edges = useMemo(
    () =>
      graphEdges.map((edge) => ({
        ...edge,
        type: "smoothstep" as const,
      })),
    [],
  );

  return (
    <div className="architecture-flow" role="img" aria-label="Qubix architecture diagram">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        colorMode={colorMode}
        fitView
        fitViewOptions={{ padding: 0.12, minZoom: 0.25, maxZoom: 1.25 }}
        minZoom={0.25}
        maxZoom={1.5}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnScroll
        zoomOnScroll
        preventScrolling={false}
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{
          type: "smoothstep",
          style: edgeStyle,
        }}
      />
    </div>
  );
}
