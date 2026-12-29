import { useEffect, useRef, useState } from "react";
import {
  BaseEdge,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import {
  Blocks,
  Braces,
  FileJson,
  Moon,
  Package,
  PanelsTopLeft,
  Puzzle,
  Server,
  Sun,
  AppWindow,
} from "lucide-react";
import "@xyflow/react/dist/style.css";
import "./catalog-flow.css";

const parts = {
  reactCatalog: {
    title: "React catalog",
    icon: Blocks,
    sub: "/runtime defineBlock",
    detail:
      "Keep definitions and components together. Import defineBlock from @qubix-editor/editor/runtime and pass component in the same call.",
  },
  dataCatalog: {
    title: "catalog.ts",
    icon: Braces,
    sub: "Fields and schemas",
    detail:
      "Keep field definitions in a module with no React imports. Core reads that catalog. The browser attaches components later.",
  },
  config: {
    title: "Page config JSON",
    icon: FileJson,
    sub: "Blocks, props, layout",
    detail:
      "The host owns the page document. createQubix renders those blocks and can attach an editor on demand. Server Core reads and writes the same JSON.",
  },
  bind: {
    title: "withCatalogComponents",
    icon: Puzzle,
    sub: "Attach React components",
    detail:
      "The browser binds each shared definition to a React component. The same Page and Editor API works after that.",
  },
  core: {
    title: "createEditorCore",
    icon: Server,
    sub: "Commands on JSON",
    detail:
      "Node.js inserts, updates and validates blocks with the shared catalog. The job writes the updated JSON back for the browser.",
  },
  qubix: {
    title: "createQubix",
    icon: Package,
    sub: "Catalog and validator",
    detail:
      "createQubix prepares the catalog and validator once. Each Page keeps its own canvas, layout and modal state.",
  },
  editor: {
    title: "qubix.Editor",
    icon: PanelsTopLeft,
    sub: "Loads on first open",
    detail:
      "The editor loads QubixEditorProvider on first activation. Opening and closing it keeps the same block elements.",
  },
  page: {
    title: "qubix.Page",
    icon: AppWindow,
    sub: "Page runtime",
    detail:
      "Page renders the canvas through QubixProvider. Without onChange this is the published view.",
  },
};

type Part = keyof typeof parts;
type Path = "all" | "react" | "server";
type Lane = "react" | "server" | "shared";
type Card = { id: Part; selected: boolean; dimmed: boolean; select: (id: Part) => void };

const lanes: Record<Part, Lane> = {
  reactCatalog: "react",
  dataCatalog: "server",
  bind: "server",
  core: "server",
  config: "shared",
  qubix: "shared",
  editor: "shared",
  page: "shared",
};

function PartButton({ id, selected, dimmed, select }: Card) {
  const { title, icon: Icon, sub } = parts[id];
  return (
    <button
      type="button"
      className="af-part"
      data-id={id}
      data-dimmed={dimmed}
      aria-pressed={selected}
      onClick={() => select(id)}
    >
      <Icon size={20} aria-hidden />
      <span>
        {title}
        <small>{sub}</small>
      </span>
    </button>
  );
}

function FlowPart({ data }: NodeProps<Node<Card>>) {
  return (
    <>
      <Handle type="target" position={Position.Left} id="left" className="arch-rf-handle" />
      <Handle type="target" position={Position.Top} id="top" className="arch-rf-handle" />
      <Handle type="target" position={Position.Right} id="right" className="arch-rf-handle" />
      <PartButton {...data} />
      <Handle type="source" position={Position.Right} id="right" className="arch-rf-handle" />
      <Handle type="source" position={Position.Bottom} id="bottom" className="arch-rf-handle" />
      <Handle type="source" position={Position.Left} id="left" className="arch-rf-handle" />
    </>
  );
}

function CatalogCoreEdge({ sourceX, sourceY, targetX, targetY, style, markerEnd }: EdgeProps) {
  const laneX = sourceX + 16;
  const bendY = sourceY + 58;
  const path = `M${sourceX} ${sourceY} L${laneX} ${sourceY} L${laneX} ${bendY} L${targetX - 16} ${bendY} L${targetX - 16} ${targetY} L${targetX} ${targetY}`;
  return <BaseEdge path={path} style={style} markerEnd={markerEnd} />;
}

const nodeTypes = { part: FlowPart };
const edgeTypes = { catalogCore: CatalogCoreEdge };
const paths = [
  { id: "all", label: "Both paths" },
  { id: "react", label: "React-only" },
  { id: "server", label: "Server Core" },
] as const;

const order: Part[] = [
  "reactCatalog",
  "dataCatalog",
  "config",
  "bind",
  "core",
  "qubix",
  "editor",
  "page",
];

export function ArchitectureFlow() {
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const [path, setPath] = useState<Path>("all");
  const [selected, setSelected] = useState<Part>("qubix");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const update = () => setWidth(Math.floor(el.getBoundingClientRect().width));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function onPath(next: Path) {
    setPath(next);
    if (next === "react" && lanes[selected] === "server") setSelected("reactCatalog");
    if (next === "server" && lanes[selected] === "react") setSelected("dataCatalog");
  }

  function select(id: Part) {
    setSelected(id);
    if (path === "react" && lanes[id] === "server") setPath("all");
    if (path === "server" && lanes[id] === "react") setPath("all");
  }

  const desktop = width >= 620;
  const cardWidth = desktop ? Math.min(176, Math.floor((width - 72) / 3)) : width;
  const dim = (lane: Lane) => path !== "all" && lane !== "shared" && lane !== path;

  const nodes: Node<Card>[] = [];
  const edges: Edge[] = [];

  function add(id: Part, column: number, y: number) {
    const x = 16 + (column * (width - 32 - cardWidth)) / 2;
    nodes.push({
      id,
      type: "part",
      position: { x, y },
      width: cardWidth,
      height: 78,
      data: { id, selected: id === selected, dimmed: dim(lanes[id]), select },
    });
  }
  function link(
    source: Part,
    target: Part,
    from = "right",
    to = "left",
    lane: Lane = "shared",
    label?: string,
    type = "smoothstep",
  ) {
    const inactive = dim(lane);
    const active = !inactive && (selected === source || selected === target);
    const color = active ? "var(--af-brand)" : "var(--af-line)";
    const arrow = { type: MarkerType.ArrowClosed, color, width: 15, height: 15 };
    edges.push({
      id: source + "-" + target,
      source,
      target,
      sourceHandle: from,
      targetHandle: to,
      type,
      animated: active,
      markerEnd: arrow,
      style: { stroke: color, strokeWidth: active ? 2 : 1.5, opacity: inactive ? 0.28 : 1 },
      label,
      labelStyle: {
        fontSize: 12,
        fill: "var(--af-text)",
        fontWeight: 550,
        opacity: inactive ? 0.35 : 1,
      },
      labelBgStyle: { fill: "var(--af-bg)", opacity: inactive ? 0.35 : 1 },
      labelBgPadding: [5, 3],
    });
  }

  add("reactCatalog", 0, 42);
  add("dataCatalog", 1, 42);
  add("config", 2, 42);
  add("bind", 1, 168);
  add("core", 2, 168);
  add("qubix", 1, 300);
  add("editor", 0, 456);
  add("page", 2, 456);
  link("reactCatalog", "qubix", "bottom", "left", "react");
  link("dataCatalog", "bind", "bottom", "top", "server");
  link("dataCatalog", "core", "right", "left", "server", undefined, "catalogCore");
  link("config", "core", "bottom", "top", "server", "JSON");
  link("bind", "qubix", "bottom", "top", "server");
  link("config", "qubix", "left", "right", "shared");
  link("qubix", "editor", "bottom", "top");
  link("qubix", "page", "bottom", "top");

  const visible = order.filter((id) => path === "all" || lanes[id] === "shared" || lanes[id] === path);
  const detail = (
    <div className="af-detail" aria-live="polite">
      <strong>{parts[selected].title}</strong>
      <div>{parts[selected].detail}</div>
    </div>
  );

  return (
    <div
      ref={host}
      className="af"
      data-dark={dark}
      data-path={path}
      role="group"
      aria-label="Choose a Qubix catalog path"
    >
      <div className="af-controls">
        <div className="af-paths" role="tablist" aria-label="Catalog path">
          {paths.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={path === item.id}
              onClick={() => onPath(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="af-theme"
          aria-label={dark ? "Use light diagram" : "Use dark diagram"}
          onClick={() => setDark(!dark)}
        >
          {dark ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
      <div className="af-hint">
        {desktop
          ? path === "all"
            ? "Select a node to trace its connections. Choose a path to focus one catalog."
            : "Select a node to trace its connections. Dimmed nodes belong to the other path."
          : "Select a card to learn how it works."}
      </div>
      {width === 0 ? null : desktop ? (
        <>
          <div className="af-canvas" style={{ height: 554 }}>
            <div className="af-zone">Your application</div>
            <div className="af-zone af-browser">Browser</div>
            <div className="af-zone af-server">Server</div>
            <div className="af-zone af-runtime">Runtime</div>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              id="catalog-path"
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={false}
              nodesFocusable={false}
              edgesFocusable={false}
              panOnDrag={false}
              zoomOnScroll={false}
              zoomOnPinch={false}
              zoomOnDoubleClick={false}
              preventScrolling={false}
              proOptions={{ hideAttribution: true }}
            />
          </div>
          {detail}
        </>
      ) : (
        <div className="af-stack">
          {visible.map((id) => (
            <div key={id}>
              <div className="af-route">{routes[id]}</div>
              <PartButton
                id={id}
                selected={selected === id}
                dimmed={false}
                select={select}
              />
              {selected === id && detail}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const routes: Record<Part, string> = {
  reactCatalog: "Your application · React catalog",
  dataCatalog: "Your application · shared catalog",
  config: "Your application · page JSON",
  bind: "Browser · attach components",
  core: "Server · commands on JSON",
  qubix: "Runtime · createQubix",
  editor: "Runtime · editor on demand",
  page: "Runtime · published canvas",
};
