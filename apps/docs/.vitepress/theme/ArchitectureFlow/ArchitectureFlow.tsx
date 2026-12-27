import Dagre from "@dagrejs/dagre";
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

const NODE_W = 260;
const NODE_H = 72;
const BUNDLE_W = 140;
const BUNDLE_H = 32;

const graphNodes: Node[] = [
  {
    id: "catalog",
    type: "archItem",
    position: { x: 0, y: 0 },
    data: {
      section: "Host React app",
      title: "Catalog",
      subtitle: "components + field schemas",
    },
  },
  {
    id: "page-config",
    type: "archItem",
    position: { x: 0, y: 0 },
    data: {
      section: "Host React app",
      title: "Page config JSON",
      subtitle: "blocks, props, layout",
    },
  },
  {
    id: "bundle",
    type: "archBundle",
    position: { x: 0, y: 0 },
    data: { title: "createQubix" },
  },
  {
    id: "create-renderer",
    type: "archItem",
    position: { x: 0, y: 0 },
    data: {
      section: "Page runtime",
      title: "qubix.Page",
    },
  },
  {
    id: "render-page",
    type: "archItem",
    position: { x: 0, y: 0 },
    data: {
      title: "QubixProvider",
      subtitle: "page canvas and blocks",
    },
  },
  {
    id: "create-editor",
    type: "archItem",
    position: { x: 0, y: 0 },
    data: {
      section: "Editor runtime",
      title: "qubix.Editor",
      subtitle: "loads on first open",
    },
  },
  {
    id: "editor-ui",
    type: "archItem",
    position: { x: 0, y: 0 },
    data: {
      title: "QubixEditorProvider",
      subtitle: "selection, history and controls",
    },
  },
];

const edgeStyle = { strokeWidth: 1.5 };

const graphEdges: Edge[] = [
  { id: "e-catalog-bundle", source: "catalog", target: "bundle", style: edgeStyle },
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

function layoutWithDagre(nodes: Node[], edges: Edge[]): Node[] {
  const g = new Dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: "TB", nodesep: 48, ranksep: 56, marginx: 16, marginy: 16 });

  for (const node of nodes) {
    const isBundle = node.type === "archBundle";
    g.setNode(node.id, {
      width: isBundle ? BUNDLE_W : NODE_W,
      height: isBundle ? BUNDLE_H : NODE_H,
    });
  }

  for (const edge of edges) {
    g.setEdge(edge.source, edge.target);
  }

  Dagre.layout(g);

  return nodes.map((node) => {
    const pos = g.node(node.id);
    const isBundle = node.type === "archBundle";
    const w = isBundle ? BUNDLE_W : NODE_W;
    const h = isBundle ? BUNDLE_H : NODE_H;
    return {
      ...node,
      position: {
        x: pos.x - w / 2,
        y: pos.y - h / 2,
      },
      style: { width: w },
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
  const nodes = useMemo(() => layoutWithDagre(graphNodes, graphEdges), []);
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
        fitViewOptions={{ padding: 0.12, minZoom: 0.5, maxZoom: 1.25 }}
        minZoom={0.4}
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
