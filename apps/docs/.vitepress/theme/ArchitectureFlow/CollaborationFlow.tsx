import {
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import {
  Blocks,
  Bot,
  Database,
  Headphones,
  Moon,
  PanelsTopLeft,
  Radio,
  Sun,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import "@xyflow/react/dist/style.css";
import "./collaboration-flow.css";

const parts = {
  catalog: {
    title: "React components",
    icon: Blocks,
    sub: "Block catalog",
    detail:
      "Your catalog pairs each block type with a React component and its editable fields. The page JSON references those types.",
  },
  editor: {
    title: "Qubix Editor",
    icon: PanelsTopLeft,
    sub: "Page in the browser",
    detail:
      "Your app passes page JSON to the editor and receives changes through onChange. Editing works without a connection to Qubix Cloud.",
  },
  storage: {
    title: "Your backend",
    icon: Database,
    sub: "Database or CMS",
    detail:
      "Your app loads the page and decides when to save or publish it. Your backend checks user permissions before writing the JSON.",
  },
  client: {
    title: "Realtime client",
    icon: Radio,
    sub: "Browser connection",
    detail:
      "The client joins a room using a project token and a room name. It sends local edits and applies changes from other participants.",
  },
  room: {
    title: "Shared room",
    icon: Users,
    sub: "Yjs document",
    detail:
      "Qubix checks the project token, site origin and room access. Participants sync changes over WebSocket. Your app still saves the page.",
  },
  voice: {
    title: "LiveKit",
    icon: Headphones,
    sub: "Voice chat",
    detail:
      "An active editor connection gives you access to voice in the same room. Audio travels between your browser and LiveKit over WebRTC, separately from document updates.",
  },
  agent: {
    title: "MCP agent",
    icon: Bot,
    sub: "External participant",
    detail:
      "An agent joins an existing room using its link and a project token. It reads the catalog and edits the shared page. It needs no voice connection.",
  },
};

type Part = keyof typeof parts;
type Card = { id: Part; selected: boolean; select: (id: Part) => void };

function PartButton({ id, selected, select }: Card) {
  const { title, icon: Icon, sub } = parts[id];

  return (
    <button
      type="button"
      className="cf-part"
      data-id={id}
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
      <PartButton {...data} />
      <Handle type="source" position={Position.Right} id="right" className="arch-rf-handle" />
      <Handle type="source" position={Position.Bottom} id="bottom" className="arch-rf-handle" />
    </>
  );
}

const nodeTypes = { part: FlowPart };
const features = ["Realtime", "Voice", "MCP"] as const;
const initial = { Realtime: false, Voice: false, MCP: false };
const focusPart = { Realtime: "room", Voice: "voice", MCP: "agent" } as const;

export function CollaborationFlow() {
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const [enabled, setEnabled] = useState(initial);
  const [selected, select] = useState<Part>("editor");
  const { Realtime, Voice, MCP } = enabled;

  useEffect(() => {
    const el = host.current;

    if (!el) return;

    const update = () => setWidth(Math.floor(el.getBoundingClientRect().width));

    update();

    const observer = new ResizeObserver(update);

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  function toggle(feature: keyof typeof initial) {
    const wasOn = enabled[feature];
    const next = feature === "Realtime" && wasOn ? initial : { ...enabled, [feature]: !wasOn };

    setEnabled(next);
    select(!wasOn ? focusPart[feature] : next.Realtime ? "room" : "editor");
  }

  const nodes: Node<Card>[] = [];
  const edges: Edge[] = [];
  const desktop = width >= 560;
  const cardWidth = desktop ? Math.min(178, Math.floor((width - 108) / 3)) : width;

  function add(id: Part, column: number, y: number) {
    const x = 16 + (column * (width - 32 - cardWidth)) / 2;

    nodes.push({
      id,
      type: "part",
      position: { x, y },
      width: cardWidth,
      height: 78,
      data: { id, selected: id === selected, select },
    });
  }

  function link(source: Part, target: Part, from = "right", to = "left", label?: string) {
    const active = selected === source || selected === target;
    const color = active ? "var(--cf-brand)" : "var(--cf-line)";
    const arrow = { type: MarkerType.ArrowClosed, color, width: 15, height: 15 };

    edges.push({
      id: source + "-" + target,
      source,
      target,
      sourceHandle: from,
      targetHandle: to,
      type: "smoothstep",
      animated: active,
      markerEnd: arrow,
      markerStart: source === "catalog" ? undefined : arrow,
      style: { stroke: color, strokeWidth: active ? 2 : 1.5 },
      label,
      labelStyle: { fontSize: 12, fill: "var(--cf-text)", fontWeight: 550 },
      labelBgStyle: { fill: "var(--cf-bg)" },
      labelBgPadding: [5, 3],
    });
  }

  add("catalog", 0, 46);
  add("editor", 1, 46);
  add("storage", 2, 46);
  link("catalog", "editor");
  link("editor", "storage");

  if (Realtime) {
    add("client", 1, 180);
    add("room", 1, 400);
    link("editor", "client", "bottom", "top", "Edits");
    link("client", "room", "bottom", "top", "WebSocket");

    if (Voice) {
      add("voice", 2, 400);
      link("client", "voice", "right", "top", "WebRTC");
    }

    if (MCP) {
      add("agent", 0, 400);
      link("agent", "room");
    }
  }

  const detail = (
    <div className="cf-detail" aria-live="polite">
      <strong>{parts[selected].title}</strong>
      <div>{parts[selected].detail}</div>
    </div>
  );

  return (
    <div
      ref={host}
      className="cf"
      data-dark={dark}
      role="group"
      aria-label="Explore the Qubix integration"
    >
      <div className="cf-controls">
        {features.map((feature) => (
          <button
            key={feature}
            type="button"
            role="switch"
            aria-checked={enabled[feature]}
            disabled={feature !== "Realtime" && !Realtime}
            onClick={() => toggle(feature)}
          >
            <span aria-hidden="true" />
            {feature}
          </button>
        ))}
        <button
          type="button"
          className="cf-theme"
          aria-label={dark ? "Use light diagram" : "Use dark diagram"}
          onClick={() => setDark(!dark)}
        >
          {dark ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
      <div className="cf-hint">
        {Realtime
          ? desktop
            ? "Select a node to trace its connections."
            : "Select a card to learn how it works."
          : "Turn on Realtime to enable Voice and MCP."}
      </div>
      {width === 0 ? null : desktop ? (
        <>
          <div className="cf-canvas" style={{ height: Realtime ? 498 : 144 }}>
            <div className="cf-zone">Your application</div>
            {Realtime && (
              <div
                className="cf-zone cf-cloud"
                style={{
                  left: MCP ? (width + cardWidth + 32) / 4 : 0,
                  textAlign: MCP ? "center" : "left",
                }}
              >
                Qubix Cloud
              </div>
            )}
            {MCP && <div className="cf-zone cf-external">External</div>}
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              id="integration"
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
        <div className="cf-stack">
          {nodes.map(({ data }) => (
            <div key={data.id}>
              <div className="cf-route">{routes[data.id]}</div>
              <PartButton {...data} />
              {data.selected && detail}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const routes: Record<Part, string> = {
  catalog: "Your application",
  editor: "Catalog → editor",
  storage: "Editor ↔ saved JSON",
  client: "Editor ↔ local and shared edits",
  room: "Qubix Cloud · client ↔ room via WebSocket",
  voice: "Qubix Cloud · browser ↔ LiveKit via WebRTC",
  agent: "External · agent ↔ shared room",
};
