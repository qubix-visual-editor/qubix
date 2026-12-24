type CompositionTabId = "overview" | "layout" | "media";

type NestingTreeMockProps = {
  activeTab?: CompositionTabId;
  /** Skip outer chrome when nested inside another frame. */
  bare?: boolean;
};

type TreeNode = {
  label: string;
  highlight?: boolean;
  children?: TreeNode[];
};

function TreeRow({ node, depth = 0 }: { node: TreeNode; depth?: number }) {
  const isHighlighted = node.highlight;
  const paddingLeft = depth * 12;

  return (
    <>
      <div
        className={`rounded-[4px] px-2.5 py-1.5 font-mono text-xs ${
          isHighlighted ? "bg-site-brand-soft font-medium text-site-ink" : "text-site-muted"
        }`}
        style={{ paddingLeft: `${paddingLeft + 10}px` }}
      >
        {node.label}
      </div>
      {node.children?.map((child) => (
        <TreeRow key={`${node.label}-${child.label}`} node={child} depth={depth + 1} />
      ))}
    </>
  );
}

function buildTree(activeTab: CompositionTabId): TreeNode[] {
  const tabNodes: TreeNode[] = [
    {
      label: "Tab 1 — Overview",
      highlight: activeTab === "overview",
      children: [
        {
          label: "Box",
          children: [{ label: "Text" }],
        },
      ],
    },
    {
      label: "Tab 2 — Layout",
      highlight: activeTab === "layout",
      children: [
        {
          label: "Box",
          children: [{ label: "Box" }, { label: "Box" }, { label: "Text" }],
        },
      ],
    },
    {
      label: "Tab 3 — Media",
      highlight: activeTab === "media",
      children: [
        {
          label: "Box",
          children: [{ label: "Image" }],
        },
      ],
    },
  ];

  return [
    {
      label: "Page",
      children: [
        {
          label: "Box (row)",
          children: [
            {
              label: "Tabs",
              children: tabNodes,
            },
          ],
        },
      ],
    },
  ];
}

export function NestingTreeMock({ activeTab = "overview", bare = false }: NestingTreeMockProps) {
  const tree = buildTree(activeTab);

  const body = (
    <>
      <div className="border-b border-site-line bg-site-surface-muted px-4 py-3">
        <p className="eyebrow text-site-muted">Layers</p>
      </div>
      <div className="space-y-0.5 p-3">
        {tree.map((node) => (
          <TreeRow key={node.label} node={node} />
        ))}
      </div>
    </>
  );

  if (bare) {
    return <div aria-hidden>{body}</div>;
  }

  return (
    <div className="glow-border overflow-hidden rounded-[6px] bg-site-surface" aria-hidden>
      {body}
    </div>
  );
}

export type { CompositionTabId };
